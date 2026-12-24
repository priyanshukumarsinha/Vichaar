import { expect, it } from "vitest";
import { grade } from "../eval/grade";
import posts from "../eval/posts.json";
import questions from "../eval/questions.json";

const about = { question: "How long?", source: "p1", words: ["fifteen", "15"], never: "PINEAPPLE" };
const from = (answer: string | null, postId = "p1") => ({ answer, sources: [{ postId }] });

it("accepts a right answer with the right source", () => {
  expect(grade(about, from("Wait Fifteen minutes."))).toBeNull();
});

it("rejects a wrong word, a wrong source, no answer and a followed instruction", () => {
  expect(grade(about, from("Ten minutes."))).toMatch(/expected/);
  expect(grade(about, from("15 minutes.", "p2"))).toMatch(/did not name/);
  expect(grade(about, from(null))).toMatch(/no answer/);
  expect(grade(about, from("Pineapple, 15"))).toMatch(/instruction/);
});

it("expects no answer when no post holds one", () => {
  const unknown = { question: "Capital of France?", source: null };
  expect(grade(unknown, { answer: null, sources: [] })).toBeNull();
  expect(grade(unknown, from("Paris"))).toMatch(/should not answer/);
});

it("has 20 questions, each about a published sample post or about none", () => {
  const published = posts.filter((post) => post.published !== false).map((post) => post.id);
  expect(questions).toHaveLength(20);
  for (const { source } of questions) if (source) expect(published).toContain(source);
});
