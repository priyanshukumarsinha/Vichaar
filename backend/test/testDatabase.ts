import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client";
import { realPostgres } from "./realPostgres";

// A real PostgreSQL inside the test, used through the real Prisma, so a wrong
// field name or a broken database rule fails here and not for a reader.
export const testDatabase = async () => {
  const { pg } = await realPostgres();
  const server = new PGLiteSocketServer({ db: pg, port: 0, host: "127.0.0.1" });
  const ready = new Promise<number>((resolve) =>
    server.addEventListener("listening", (event: any) => resolve(event.detail.port))
  );
  await server.start();
  const port = await ready;

  const prisma: any = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: `postgresql://postgres:postgres@127.0.0.1:${port}/postgres`,
      max: 1, // it accepts one connection at a time
    }),
  });

  return {
    prisma,
    clear: () => pg.exec('TRUNCATE "User" CASCADE'),
    stop: async () => {
      await prisma.$disconnect();
      await server.stop();
      await pg.close();
    },
  };
};
