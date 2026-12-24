import { Hono } from "hono";
import { sign } from "hono/jwt";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ask } from "../src/router/ask.routes";
import { chunksOf, paragraphsOf } from "../src/utils/postText";
import { realPostgres } from "./realPostgres";

const env = { JWT_SECRET: "only-for-tests", GEMINI_API_KEY: "test-key" };
const topics = ["tea", "train", "chess"];

// Stands in for Gemini. A text about tea points one way, one about trains
// another, so the real search in PostgreSQL has something to find.
const vectorOf = (text: string) => {
  const vector = Array(768).fill(0);
  vector[767] = 0.1;
  topics.forEach((topic, i) => (vector[i] = text.toLowerCase().split(topic).length - 1));
  return vector;
};

let db: Awaited<ReturnType<typeof realPostgres>>;
let app: Hono<any>;
let token: string;
let embedded: string[]; // every text sent to be embedded
let excerpts: any[]; // the excerpts sent with the last question
let reply: any; // what the answer model says next
let broken: string | null; // embedding any text with this word fails

const gemini = async (url: any, init: any) => {
  const body = JSON.parse(init.body);
  if (String(url).endsWith(":batchEmbedContents")) {
    const texts = body.requests.map((one: any) => one.content.parts[0].text);
    embedded.push(...texts);
    if (broken && texts.some((text: string) => text.includes(broken!))) return new Response("{}", { status: 500 });
    return Response.json({ embeddings: texts.map((text: string) => ({ values: vectorOf(text) })) });
  }
  excerpts = JSON.parse(body.contents[0].parts[0].text).excerpts;
  const text = typeof reply === "string" ? reply : JSON.stringify(reply);
  return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
};

const send = async (question: unknown, as: string | null = token, settings: object = env) => {
  const res = await app.request(
    "/ask",
    {
      method: "POST",
      headers: as ? { Authorization: `Bearer ${as}` } : {},
      body: JSON.stringify({ question }),
    },
    settings
  );
  return { status: res.status, body: (await res.json()) as any };
};

beforeEach(async () => {
  db ??= await realPostgres(); // starting it takes a second, so start it once
  await db.pg.exec(`TRUNCATE "User" CASCADE`);
  await db.addUser("asha");
  await db.addPost({ id: "p-tea", title: "Making tea", content: "Steep the tea for four minutes." });
  await db.addPost({ id: "p-train", title: "Night train", content: "The train leaves at nine." });

  embedded = [];
  excerpts = [];
  broken = null;
  reply = { answered: true, answer: "Four minutes.", sources: [1] };
  vi.stubGlobal("fetch", vi.fn(gemini));
  vi.spyOn(console, "error").mockImplementation(() => {});

  token = await sign({ id: "asha" }, env.JWT_SECRET);
  app = new Hono<any>();
  app.use(async (c, next) => {
    c.set("prisma", db.prisma);
    await next();
  });
  app.route("/ask", ask);
});

describe("asking a question", () => {
  it("finds the closest post, answers and links it", async () => {
    const { status, body } = await send("How long should tea steep?");
    expect(status).toBe(200);
    expect(excerpts[0].title).toBe("Making tea");
    expect(body.data).toEqual({
      answer: "Four minutes.",
      sources: [
        { postId: "p-tea", title: "Making tea", authorName: "Asha", excerpt: "Making tea\nSteep the tea for four minutes." },
      ],
    });
  });

  it("needs sign-in, a real question and a key, and spends nothing without them", async () => {
    expect((await send("How long should tea steep?", null)).status).toBe(401);
    expect((await send("  a ")).status).toBe(400);
    expect((await send("a".repeat(501))).status).toBe(400);
    expect((await send(["not text"])).status).toBe(400);
    expect((await send("How long?", token, { JWT_SECRET: env.JWT_SECRET })).status).toBe(503);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("does not call the answer model when there are no posts", async () => {
    await db.pg.exec(`DELETE FROM "Post"`);
    expect((await send("How long should tea steep?")).body.data).toEqual({ answer: null, sources: [] });
    expect(fetch).toHaveBeenCalledTimes(1); // only the question was embedded
  });
});

describe("an answer is not shown when", () => {
  it("the posts do not hold it", async () => {
    reply = { answered: false, answer: "", sources: [] };
    expect((await send("Who won the chess final?")).body.data.answer).toBeNull();
  });

  it("it names no real source", async () => {
    reply = { answered: true, answer: "Trust me.", sources: [0, 99] };
    expect((await send("How long should tea steep?")).body.data.answer).toBeNull();
  });

  it("the model replies with something else, and the reason stays on the server", async () => {
    reply = "not JSON";
    const { status, body } = await send("How long should tea steep?");
    expect(status).toBe(502);
    expect(body.message).toBe("The answer could not be prepared. Please try again.");
  });
});

describe("drafts and edits", () => {
  it("never send a draft to the AI", async () => {
    await db.addPost({ id: "p-draft", title: "Secret tea", content: "Tea tea tea", published: false });
    await send("What is the secret tea?");
    expect(embedded.join()).not.toContain("Secret tea");
    expect(excerpts.map((one) => one.title)).not.toContain("Secret tea");
  });

  it("stop using a post as soon as it is unpublished", async () => {
    await send("How long should tea steep?");
    await db.pg.exec(`UPDATE "Post" SET "published" = false WHERE "id" = 'p-tea'`);
    await send("How long should tea steep?");
    expect(excerpts.map((one) => one.title)).toEqual(["Night train"]);
    const left = await db.pg.query<any>(`SELECT DISTINCT "postId" FROM "Chunk"`);
    expect(left.rows).toEqual([{ postId: "p-train" }]);
  });

  it("use the new text after an edit, and prepare only that post again", async () => {
    await send("How long should tea steep?");
    await db.pg.exec(`UPDATE "Post" SET "content" = 'Steep the tea for six minutes.' WHERE "id" = 'p-tea'`);
    embedded = [];
    await send("How long should tea steep?");
    expect(embedded).toHaveLength(2); // the edited post and the question
    expect(excerpts[0].text).toContain("six minutes");
    expect(JSON.stringify(excerpts)).not.toContain("four minutes");
  });

  it("keep answering when one post cannot be prepared, and try it again later", async () => {
    broken = "train";
    expect((await send("How long should tea steep?")).status).toBe(200);
    broken = null;
    await send("How long should tea steep?");
    expect(excerpts.map((one) => one.title).sort()).toEqual(["Making tea", "Night train"]);
  });
});

describe("limits", () => {
  const asked = (user: string, count: number, hoursAgo: number) =>
    db.pg.query(
      `INSERT INTO "Question" ("id", "userId", "askedAt")
       SELECT $1::text || n, $1::text, CURRENT_TIMESTAMP - make_interval(hours => $3::int)
       FROM generate_series(1, $2::int) n`,
      [user, count, hoursAgo]
    );

  it("stop one person after 20 questions in a day, but not others", async () => {
    await db.addUser("ravi");
    await asked("asha", 19, 1);
    expect((await send("How long should tea steep?")).status).toBe(200);
    expect((await send("How long should tea steep?")).status).toBe(429);
    const ravi = await sign({ id: "ravi" }, env.JWT_SECRET);
    expect((await send("How long should tea steep?", ravi)).status).toBe(200);
  });

  it("stop everyone after 200 questions in a day", async () => {
    await db.addUser("ravi");
    await asked("ravi", 200, 1);
    expect((await send("How long should tea steep?")).status).toBe(429);
  });

  it("start again after a day", async () => {
    await asked("asha", 20, 25);
    expect((await send("How long should tea steep?")).status).toBe(200);
  });
});

describe("post text", () => {
  it("keeps the words of every kind of block", () => {
    const blocks = [
      { type: "header", data: { text: "Tea &amp; <b>milk</b>" } },
      { type: "list", data: { items: ["One", { content: "Two", items: [{ content: "Three", items: [] }] }] } },
      { type: "table", data: { content: [["Cup", "Time"], ["Big", "5"]] } },
      { type: "image", data: { caption: "A pot", file: { url: "x" } } },
      { type: "paragraph", data: { text: "&nbsp;" } },
    ];
    expect(paragraphsOf(JSON.stringify({ blocks }))).toEqual([
      "Tea & milk",
      "One\nTwo\nThree",
      "Cup | Time\nBig | 5",
      "A pot",
    ]);
  });

  it("is cut into chunks of up to 1,000 characters without losing a word", () => {
    const words = Array.from({ length: 900 }, (_, i) => `word${i}`);
    const chunks = chunksOf(["Short", words.join(" "), "x".repeat(2500)]);
    expect(Math.max(...chunks.map((chunk) => chunk.length))).toBeLessThanOrEqual(1000);
    expect(chunks.join(" ").split(/\s+/).filter((word) => word.startsWith("word"))).toEqual(words);
    expect(chunks.join("").match(/x/g)).toHaveLength(2500);
  });
});
