import { readFileSync } from "node:fs";

// A small in-memory database for tests. It reads the field names from
// schema.prisma and refuses any name that is not there, so a typo in a
// controller fails the test instead of failing for a reader.
const schema = readFileSync(new URL("../prisma/schema.prisma", import.meta.url), "utf8");
const scalars = ["String", "Boolean", "DateTime", "Int"];

const fieldsOf = (model: string) => {
  const block = schema.match(new RegExp(`model ${model} \\{([^}]*)\\}`))![1];
  return block
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .filter(([, type]) => type && scalars.includes(type.replace("?", "")))
    .map(([name]) => name);
};

type Row = Record<string, any>;

const table = (model: string, defaults: Row = {}) => {
  const fields = fieldsOf(model);
  const rows: Row[] = [];
  let next = 1;

  const known = (values: Row = {}) => {
    for (const key of Object.keys(values)) {
      if (!fields.includes(key)) throw new Error(`${model} has no field "${key}"`);
    }
    return values;
  };
  const find = (where: Row) => {
    known(where);
    return rows.filter((row) => Object.entries(where).every(([k, v]) => row[k] === v));
  };

  return {
    rows,
    create: async ({ data }: Row) => {
      const row = { id: `${model}-${next++}`, ...defaults, ...known(data) };
      rows.push(row);
      return { ...row };
    },
    findUnique: async ({ where }: Row) => find(where)[0] ?? null,
    findFirst: async ({ where }: Row) => find(where)[0] ?? null,
    findMany: async ({ where = {}, orderBy = {} }: Row = {}) => {
      known(orderBy);
      return find(where);
    },
    count: async ({ where = {} }: Row = {}) => find(where).length,
    update: async ({ where, data }: Row) => Object.assign(find(where)[0], known(data)),
    delete: async ({ where }: Row) => rows.splice(rows.indexOf(find(where)[0]), 1)[0],
  };
};

export const fakePrisma = () => ({
  user: table("User"),
  post: table("Post", { published: false, likesCount: 0, comentCount: 0 }),
  like: table("Like"),
  comment: table("Comment"),
});
