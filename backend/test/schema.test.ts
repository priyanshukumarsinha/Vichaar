import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";

const folder = new URL("../prisma/migrations/", import.meta.url);
const names = readdirSync(folder).filter((name) => !name.endsWith(".toml")).sort();
const run = (pg: PGlite, name: string) => pg.exec(readFileSync(new URL(`${name}/migration.sql`, folder), "utf8"));
let pg: PGlite;

beforeAll(async () => {
  pg = await PGlite.create({ extensions: { vector } });
}, 60_000);
afterAll(() => pg.close());

describe("the version 1 migration", () => {
  it("keeps existing data, and removes only repeated likes", async () => {
    const last = names.indexOf("20261224070000_finish_v1");
    for (const name of names.slice(0, last)) await run(pg, name);
    await pg.exec(`
      INSERT INTO "User" ("id", "email", "password", "username") VALUES ('u', 'u@example.com', 'x', 'u');
      INSERT INTO "Post" ("id", "title", "content", "published", "authorId", "authorName", "likesCount")
        VALUES ('p', 'Old post', 'Text', true, 'u', 'U', 3);
      INSERT INTO "Like" ("id", "postId", "userId") VALUES ('1', 'p', 'u'), ('2', 'p', 'u'), ('3', 'p', 'u');
      INSERT INTO "Comment" ("id", "content", "postId", "authorId", "authorName") VALUES ('c', 'Hi', 'p', 'u', 'U');`);
    await run(pg, names[last]);

    const { rows } = await pg.query<any>(
      `SELECT "title", "likesCount", "tags", (SELECT count(*)::int FROM "Comment") AS comments, (SELECT count(*)::int FROM "Like") AS likes FROM "Post"`
    );
    expect(rows).toEqual([{ title: "Old post", likesCount: 1, tags: [], comments: 1, likes: 1 }]);
  });
});
