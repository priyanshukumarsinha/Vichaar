import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { readdirSync, readFileSync } from "node:fs";

// A real PostgreSQL that runs inside the test, built by the same migrations as
// the live one. Search needs it, because the stand-in database has no SQL.
export const realPostgres = async () => {
  const pg = await PGlite.create({ extensions: { vector } });
  const folder = new URL("../prisma/migrations/", import.meta.url);
  const names = readdirSync(folder).filter((name) => !name.endsWith(".toml")).sort();
  for (const name of names) {
    await pg.exec(readFileSync(new URL(`${name}/migration.sql`, folder), "utf8"));
  }

  const run = (parts: TemplateStringsArray, values: unknown[]) =>
    pg.query<any>(parts.reduce((sql, part, i) => `${sql}$${i}${part}`), values);

  // the Prisma methods that "Ask this blog" uses
  const prisma = {
    $queryRaw: async (sql: TemplateStringsArray, ...values: unknown[]) => (await run(sql, values)).rows,
    $executeRaw: async (sql: TemplateStringsArray, ...values: unknown[]) =>
      (await run(sql, values)).affectedRows ?? 0,
    $transaction: async (change: (tx: any) => Promise<unknown>) => {
      await pg.exec("BEGIN");
      try {
        const result = await change(prisma);
        await pg.exec("COMMIT");
        return result;
      } catch (error) {
        await pg.exec("ROLLBACK");
        throw error;
      }
    },
  };

  return {
    pg,
    prisma,
    addUser: (id: string) =>
      pg.query(`INSERT INTO "User" ("id", "email", "password", "username") VALUES ($1, $1, 'x', $1)`, [id]),
    addPost: (post: { id: string; title: string; content: string; published?: boolean }) =>
      pg.query(
        `INSERT INTO "Post" ("id", "title", "content", "published", "authorId", "authorName")
         VALUES ($1, $2, $3, $4, 'asha', 'Asha')`,
        [post.id, post.title, post.content, post.published ?? true]
      ),
  };
};
