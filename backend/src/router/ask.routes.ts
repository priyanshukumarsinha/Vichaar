import { Hono } from "hono";
import { ask as answer } from "../controller/ask.controller";
import { authMiddleware } from "../middlewares/authMiddleware";

type Bindings = {
  DATABASE_URL: string;
  JWT_SECRET: string;
  GEMINI_API_KEY: string;
};

type Variables = {
  userId: string;
  prisma: object;
};

const ask = new Hono<{ Bindings: Bindings; Variables: Variables }>();

ask.post("/", authMiddleware, answer);

export { ask };
