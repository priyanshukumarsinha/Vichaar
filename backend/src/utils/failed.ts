import { Context } from "hono";
import { z } from "zod";
import { jsonResponse } from "./jsonResponse";

// Wrong input is the caller's mistake (400). Anything else is ours (500).
export const failed = (c: Context, action: string, error: unknown) => {
  if (error instanceof z.ZodError) {
    // say what is wrong, so the person can correct it
    return jsonResponse(c, 400, "error", error.issues[0].message, {
      issues: error.issues.map((issue) => issue.message),
    });
  }
  if (error instanceof SyntaxError) {
    return jsonResponse(c, 400, "error", "The request is not valid JSON");
  }
  if ((error as { code?: string })?.code === "P2003") {
    // the row belongs to an account or a post that was deleted a moment ago
    return jsonResponse(c, 404, "error", "That account or post no longer exists");
  }
  console.error(`Error ${action}:`, error);
  return jsonResponse(c, 500, "error", "Internal Server Error");
};
