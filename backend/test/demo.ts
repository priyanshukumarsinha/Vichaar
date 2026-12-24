// Runs the whole API on this computer with sample posts. It needs no keys, and
// everything is forgotten when it stops. "Ask this blog" needs GEMINI_API_KEY.
import { serve } from "@hono/node-server";
import { readFileSync } from "node:fs";
import { createApp } from "../src/app";
import { hashPassword } from "../src/utils/password";
import { testDatabase } from "./testDatabase";

const { prisma } = await testDatabase();
const samples = JSON.parse(readFileSync(new URL("../eval/posts.json", import.meta.url), "utf8"));

const user = await prisma.user.create({
  data: { email: "demo@example.com", username: "demo", name: "Demo Writer", password: await hashPassword("demo123") },
});
for (const { title, content, published = true } of samples) {
  await prisma.post.create({
    data: { title, content, published, authorId: user.id, authorName: user.name, tags: ["sample"] },
  });
}

const app = createApp(async (c, next) => {
  c.set("prisma" as never, prisma as never);
  await next();
});
const env = { JWT_SECRET: crypto.randomUUID(), GEMINI_API_KEY: process.env.GEMINI_API_KEY };

serve({ fetch: (request) => app.fetch(request, env), port: 8787 }, () =>
  console.log("API: http://localhost:8787\nSign in as demo with the password demo123")
);
