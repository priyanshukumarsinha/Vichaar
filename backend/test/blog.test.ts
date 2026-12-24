import { Hono } from "hono";
import { sign } from "hono/jwt";
import { beforeEach, describe, expect, it } from "vitest";
import { blog } from "../src/router/blog.routes";
import { userRoute } from "../src/router/user.routes";
import { fakePrisma } from "./fakePrisma";

const env = { JWT_SECRET: "only-for-tests" };
let db: ReturnType<typeof fakePrisma>;
let app: Hono<any>;
let asha: string;
let ravi: string;
let post: any;
let draft: any;

const call = async (method: string, path: string, token?: string, body?: unknown) => {
  const res = await app.request(
    `/blog${path}`,
    {
      method,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
    },
    env
  );
  return { status: res.status, body: (await res.json()) as any };
};

beforeEach(async () => {
  db = fakePrisma();
  app = new Hono<any>();
  app.use(async (c, next) => {
    c.set("prisma", db);
    await next();
  });
  app.route("/blog", blog);
  app.route("/user", userRoute);

  const a = await db.user.create({ data: { name: "Asha", username: "asha", email: "a@test", password: "x" } });
  const r = await db.user.create({ data: { name: "Ravi", username: "ravi", email: "r@test", password: "x" } });
  asha = await sign({ id: a.id }, env.JWT_SECRET);
  ravi = await sign({ id: r.id }, env.JWT_SECRET);
  post = await db.post.create({ data: { title: "Hello", content: "World", published: true, authorId: a.id, authorName: "Asha" } });
  draft = await db.post.create({ data: { title: "Secret", content: "Not ready", authorId: a.id, authorName: "Asha" } });
});

describe("signing in", () => {
  it("is needed to write, edit, like, comment and delete", async () => {
    const calls = [
      call("POST", "/create", undefined, {}),
      call("PUT", "", undefined, {}),
      call("POST", `/${post.id}/like`),
      call("POST", `/${post.id}/comment`, undefined, { comment: "Hi" }),
      call("DELETE", `/${post.id}/comment/any`),
    ];
    for (const { status } of await Promise.all(calls)) expect(status).toBe(401);
  });

  it("rejects a token signed with another secret", async () => {
    const fake = await sign({ id: "User-1" }, "wrong");
    expect((await call("POST", `/${post.id}/like`, fake)).status).toBe(401);
  });
});

describe("posts", () => {
  it("can be created and then read", async () => {
    const made = await call("POST", "/create", asha, { title: "New post", content: "Some text", published: true });
    expect(made.status).toBe(201);
    expect((await call("GET", `/b/${made.body.data.id}`)).status).toBe(200);
  });

  it("can be edited only by their author", async () => {
    const change = { id: post.id, title: "Changed", content: "New text", published: true };
    expect((await call("PUT", "", ravi, change)).status).toBe(403);
    expect((await call("PUT", "", asha, change)).status).toBe(200);
    expect(db.post.rows[0].title).toBe("Changed");
  });

  it("save the new subtitle and reading time when edited", async () => {
    const change = { id: post.id, title: "Changed", content: "a".repeat(900), published: true, subHeading: "New subtitle" };
    await call("PUT", "", asha, change);
    expect(db.post.rows[0]).toMatchObject({ subHeading: "New subtitle", readTime: 5 });
  });

  it("explain wrong input with a 400", async () => {
    expect((await call("POST", "/create", asha, { title: "x", content: "y" })).status).toBe(400);
  });
});

describe("drafts", () => {
  it("stay out of the feed, the profile and direct links", async () => {
    expect((await call("GET", "/blogs")).body.data.blogs.map((b: any) => b.title)).toEqual(["Hello"]);
    expect((await call("GET", "/u/asha")).body.data.blogs.map((b: any) => b.title)).toEqual(["Hello"]);
    expect((await call("GET", `/b/${draft.id}`)).status).toBe(404);
    expect((await call("GET", `/${draft.id}/comments`)).status).toBe(404);
  });
});

describe("public profile", () => {
  it("shows no email, password or drafts", async () => {
    const res = await app.request("/user/u/asha", { method: "POST" }, env);
    const { data } = (await res.json()) as any;
    expect(Object.keys(data.user).sort()).toEqual(["id", "name", "username"]);
  });
});

describe("likes", () => {
  it("tell a reader whether they liked the post", async () => {
    expect((await call("GET", `/${post.id}/like`)).status).toBe(401);
    expect((await call("GET", `/${post.id}/like`, ravi)).body.data).toEqual({ liked: false, likesCount: 0 });
    await call("POST", `/${post.id}/like`, ravi);
    expect((await call("GET", `/${post.id}/like`, ravi)).body.data).toEqual({ liked: true, likesCount: 1 });
    expect((await call("GET", `/${post.id}/like`, asha)).body.data.liked).toBe(false);
    expect((await call("GET", `/${draft.id}/like`, asha)).status).toBe(404);
  });

  it("count each person once and can be taken back", async () => {
    expect((await call("POST", `/${post.id}/like`, asha)).body.data).toEqual({ liked: true, likesCount: 1 });
    expect((await call("POST", `/${post.id}/like`, ravi)).body.data).toEqual({ liked: true, likesCount: 2 });
    expect((await call("POST", `/${post.id}/like`, asha)).body.data).toEqual({ liked: false, likesCount: 1 });
    expect(db.post.rows[0].likesCount).toBe(1);
  });
});

describe("comments", () => {
  it("show the writer's name and update the count", async () => {
    const { status, body } = await call("POST", `/${post.id}/comment`, ravi, { comment: "  Nice post  " });
    expect(status).toBe(201);
    expect(body.data.comment).toMatchObject({ content: "Nice post", authorName: "Ravi" });
    expect(db.post.rows[0].comentCount).toBe(1);
    expect((await call("GET", `/${post.id}/comments`)).body.data.comments).toHaveLength(1);
  });

  it("cannot be blank", async () => {
    expect((await call("POST", `/${post.id}/comment`, ravi, { comment: "   " })).status).toBe(400);
  });

  it("can be deleted only by the person who wrote them", async () => {
    const { body } = await call("POST", `/${post.id}/comment`, ravi, { comment: "Mine" });
    const path = `/${post.id}/comment/${body.data.comment.id}`;
    expect((await call("DELETE", path, asha)).status).toBe(403);
    expect((await call("DELETE", path, ravi)).status).toBe(200);
    expect(db.comment.rows).toHaveLength(0);
    expect(db.post.rows[0].comentCount).toBe(0);
  });
});
