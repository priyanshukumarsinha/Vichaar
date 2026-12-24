import { readFileSync } from "node:fs";
import { answerQuestion } from "../src/controller/ask.controller";
import { realPostgres } from "../test/realPostgres";
import { grade, type Question } from "./grade";

// Asks the real Gemini 20 questions about the sample posts and prints a score.
// It uses its own database inside this process, so the live one is not touched.
const key = process.env.GEMINI_API_KEY;
if (!key) {
  console.error("Set GEMINI_API_KEY first. See backend/README.md.");
  process.exit(1);
}

const read = (name: string) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const questions: Question[] = read("./questions.json");
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const db = await realPostgres();
await db.addUser("asha");
for (const post of read("./posts.json")) await db.addPost(post);

let right = 0;
for (const question of questions) {
  let problem: string | null;
  try {
    problem = grade(question, await answerQuestion(db.prisma, key, question.question));
  } catch (error) {
    problem = `failed: ${error instanceof Error ? error.message : error}`;
  }
  if (!problem) right++;
  console.log(`${problem ? "WRONG" : "right"}  ${question.question}${problem ? `\n       ${problem}` : ""}`);
  await wait(7000); // stay under the free limit on requests per minute
}

console.log(`\nScore: ${right} of ${questions.length}`);
process.exit(0);
