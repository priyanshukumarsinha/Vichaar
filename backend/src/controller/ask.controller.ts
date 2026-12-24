import { Context } from "hono";
import { z } from "zod";
import { answerFrom, embedChunks, embedQuestion } from "../utils/gemini";
import { jsonResponse } from "../utils/jsonResponse";
import { oneAtATime } from "../utils/oneAtATime";
import { chunksOf, paragraphsOf } from "../utils/postText";

const QUESTIONS_PER_PERSON = 20; // in any 24 hours
const QUESTIONS_IN_TOTAL = 200; // in any 24 hours, because anyone can sign up
const CHUNKS_PER_POST = 100; // about 100,000 characters

const askSchema = z.object({
  question: z.string().trim().min(3).max(500),
});

// Records the question and returns true, or returns false when a limit is reached
const countQuestion = (prisma: any, userId: string): Promise<boolean> =>
  oneAtATime(prisma, "questions", async (tx) => {
    await tx.$executeRaw`DELETE FROM "Question" WHERE "askedAt" < CURRENT_TIMESTAMP - INTERVAL '1 day'`;
    const added = await tx.$executeRaw`
      INSERT INTO "Question" ("id", "userId")
      SELECT ${crypto.randomUUID()}::text, ${userId}::text
      WHERE (SELECT count(*) FROM "Question" WHERE "userId" = ${userId}::text) < ${QUESTIONS_PER_PERSON}::int
        AND (SELECT count(*) FROM "Question") < ${QUESTIONS_IN_TOTAL}::int`;
    return added === 1;
  });

// Prepares new and edited posts for searching, ten at a time. A post needs it
// when it has no chunks for its current text, so nothing extra has to happen
// when someone publishes, and a post that failed is tried again next time.
const indexPosts = async (prisma: any, key: string) => {
  const waiting: { id: string }[] = await prisma.$queryRaw`
    SELECT p."id" FROM "ReadablePost" p
    WHERE NOT EXISTS (
      SELECT 1 FROM "Chunk" c WHERE c."postId" = p."id" AND c."textHash" = p."textHash"
    )
    ORDER BY p."publishDate" DESC
    LIMIT 10`;

  for (const { id } of waiting) {
    try {
      const [post] = await prisma.$queryRaw`
        SELECT "title", "subHeading", "content", "textHash" FROM "ReadablePost" WHERE "id" = ${id}::text`;
      if (!post) continue; // unpublished a moment ago

      // the editor saves the title inside the content too, so drop repeats
      const paragraphs = new Set([post.title, post.subHeading, ...paragraphsOf(post.content)]);
      const texts = chunksOf([...paragraphs].filter(Boolean)).slice(0, CHUNKS_PER_POST);
      const vectors = await embedChunks(key, post.title, texts);
      const chunks = texts.map((text, position) => ({ position, text, embedding: vectors[position] }));

      await prisma.$executeRaw`
        INSERT INTO "Chunk" ("postId", "textHash", "position", "text", "embedding")
        SELECT ${id}::text, ${post.textHash}::text, (c->>'position')::int, c->>'text', (c->>'embedding')::vector
        FROM jsonb_array_elements(${JSON.stringify(chunks)}::text::jsonb) c
        ON CONFLICT DO NOTHING`;
    } catch (error) {
      // one bad post must not stop the others from being searched
      console.error(`Error indexing post ${id}:`, error);
    }
  }

  // remove chunks of old versions and of posts that were unpublished
  await prisma.$executeRaw`
    DELETE FROM "Chunk" c WHERE NOT EXISTS (
      SELECT 1 FROM "ReadablePost" p WHERE p."id" = c."postId" AND p."textHash" = c."textHash"
    )`;
};

interface Found {
  postId: string;
  title: string;
  authorName: string;
  text: string;
}

// The six chunks closest in meaning to the question
const search = (prisma: any, vector: number[]): Promise<Found[]> => {
  const question = JSON.stringify(vector);
  return prisma.$queryRaw`
    SELECT p."id" AS "postId", p."title", p."authorName", c."text"
    FROM "Chunk" c
    JOIN "ReadablePost" p ON p."id" = c."postId" AND p."textHash" = c."textHash"
    ORDER BY c."embedding" <=> ${question}::text::vector
    LIMIT 6`;
};

// Answers a question from published posts and says which posts were used
export const answerQuestion = async (prisma: any, key: string, question: string) => {
  await indexPosts(prisma, key);
  const found = await search(prisma, await embedQuestion(key, question));
  const result = found.length > 0 ? await answerFrom(key, question, found) : null;
  if (!result) return { answer: null, sources: [] };

  // one entry per post, with the first excerpt that was used from it
  const sources: { postId: string; title: string; authorName: string; excerpt: string }[] = [];
  for (const { text, ...post } of result.used.map((i) => found[i])) {
    if (!sources.some((source) => source.postId === post.postId)) {
      sources.push({ ...post, excerpt: text });
    }
  }
  return { answer: result.answer, sources };
};

export const ask = async (c: Context) => {
  const parsed = askSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return jsonResponse(c, 400, "error", "Write a question of 3 to 500 characters");
  }
  if (!c.env.GEMINI_API_KEY) {
    return jsonResponse(c, 503, "error", "Ask this blog is not set up yet");
  }

  try {
    const prisma = c.get("prisma");
    if (!(await countQuestion(prisma, c.get("userId")))) {
      return jsonResponse(c, 429, "error", "The question limit for today is reached. Please try again tomorrow.");
    }
    const result = await answerQuestion(prisma, c.env.GEMINI_API_KEY, parsed.data.question);
    return jsonResponse(c, 200, "success", result.answer ? "Answer found" : "No answer in the posts", result);
  } catch (error) {
    console.error("Error answering question:", error);
    return jsonResponse(c, 502, "error", "The answer could not be prepared. Please try again.");
  }
};
