// Makes a second Prisma client for the tests and the demo. The deployed one
// talks to Prisma Accelerate. This one talks to a local PostgreSQL.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const schema = readFileSync(here("../prisma/schema.prisma"), "utf8").replace(
  /generator client \{[^}]*\}/,
  'generator client {\n  provider = "prisma-client-js"\n  output = "./client"\n  engineType = "client"\n}'
);
mkdirSync(here("./generated"), { recursive: true });
writeFileSync(here("./generated/schema.prisma"), schema);
execFileSync("npx", ["prisma", "generate", "--schema", here("./generated/schema.prisma")], {
  stdio: ["ignore", "ignore", "inherit"],
  cwd: here(".."),
});
