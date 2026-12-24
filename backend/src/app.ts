import { Hono, MiddlewareHandler } from "hono";
import { cors } from "hono/cors";
import { ask } from "./router/ask.routes";
import { blog } from "./router/blog.routes";
import { image } from "./router/image.routes";
import { userRoute } from "./router/user.routes";
import { jsonResponse } from "./utils/jsonResponse";

// The database is passed in, so the tests can run the same app on their own one
export const createApp = (database: MiddlewareHandler) => {
  const app = new Hono();

  app.use(cors());

  app.get("/", (c) => {
    return c.json({
      statusCode: 200,
      status: "success",
      message: "Welcome to Vichaar!",
    });
  });

  app.use("/api/*", database);

  app.route("/api/v1/user", userRoute);
  app.route("/api/v1/blog", blog);
  app.route("/api/v1/ask", ask);
  app.route("/api/v1/image", image);

  app.notFound((c) => jsonResponse(c, 404, "error", "There is nothing at this address"));
  app.onError((error, c) => {
    console.error("Unexpected error:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  });

  return app;
};
