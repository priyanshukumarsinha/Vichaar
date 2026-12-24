import { Context, Next } from "hono";
import { verify } from "hono/jwt";
import { jsonResponse } from "../utils/jsonResponse";

// Lets a request through only with a valid "Authorization: Bearer <token>" header
export const authMiddleware = async (c: Context, next: Next) => {
  const [scheme, token] = (c.req.header("Authorization") ?? "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return jsonResponse(c, 401, "error", "Please sign in first");
  }

  try {
    const payload = await verify(token, c.env.JWT_SECRET, "HS256");
    c.set("userId", payload.id);
  } catch {
    return jsonResponse(c, 401, "error", "Please sign in again");
  }

  await next();
};
