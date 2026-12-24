import { afterAll, beforeAll, beforeEach } from "vitest";
import { createApp } from "../src/app";
import { testDatabase } from "./testDatabase";

export const env = { JWT_SECRET: "only-for-tests" };

type Reply = { status: number; body: any };
export type Call = (method: string, path: string, token?: string, body?: unknown) => Promise<Reply>;

// The whole API on an empty database that is cleared before each test
export const useApi = () => {
  let database: Awaited<ReturnType<typeof testDatabase>>;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    database = await testDatabase();
    app = createApp(async (c, next) => {
      c.set("prisma" as never, database.prisma as never);
      await next();
    });
  }, 60_000);
  beforeEach(() => database.clear());
  afterAll(() => database?.stop());

  const request = (path: string, init?: RequestInit) => app.request(`/api/v1${path}`, init, env);

  const call: Call = async (method, path, token, body) => {
    const res = await request(path, {
      method,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };

  // makes an account and returns its token and details
  const signUp = async (username: string, name = username) => {
    const { body } = await call("POST", "/user/signup", undefined, {
      username, name, email: `${username}@example.com`, password: "secret1",
    });
    return { token: body.data.token as string, id: body.data.user.id as string };
  };

  const write = async (token: string, title: string, more: object = {}) =>
    (await call("POST", "/blog/create", token, { title, content: "Some text", published: true, ...more })).body.data;

  return { request, call, signUp, write, db: () => database.prisma };
};

export const titles = (reply: Reply) => reply.body.data.blogs.map((blog: any) => blog.title);
