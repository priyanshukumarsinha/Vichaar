import { decode, sign } from "hono/jwt";
import { beforeEach, describe, expect, it } from "vitest";
import { isHashed } from "../src/utils/password";
import { env, titles, useApi } from "./helpers";

const api = useApi();
const { call, signUp, write } = api;
let asha: { token: string; id: string };

beforeEach(async () => {
  asha = await signUp("asha", "Asha");
});

const signIn = (login: object) => call("POST", "/user/signin", undefined, login);

describe("accounts", () => {
  it("store a hash and never send it back", async () => {
    const user = await api.db().user.findUnique({ where: { id: asha.id } });
    expect(isHashed(user.password)).toBe(true);
    const { body } = await signIn({ email: "asha@example.com", password: "secret1" });
    expect(JSON.stringify(body)).not.toContain("pbkdf2");
  });

  it("need their own email and a simple username", async () => {
    const input = { email: "new@example.com", username: "asha", password: "secret1" };
    expect((await call("POST", "/user/signup", undefined, input)).body.message).toMatch(/already taken/);
    expect((await call("POST", "/user/signup", undefined, { ...input, username: "a b/c" })).status).toBe(400);
  });
});

describe("signing in", () => {
  it("works with an email or a username", async () => {
    expect((await signIn({ email: "asha@example.com", password: "secret1" })).status).toBe(200);
    expect((await signIn({ username: "asha", password: "secret1" })).status).toBe(200);
  });

  it("gives the same answer for a wrong password and an unknown person", async () => {
    const wrong = await signIn({ username: "asha", password: "nope123" });
    expect(wrong.status).toBe(401);
    expect(await signIn({ username: "nobody", password: "nope123" })).toEqual(wrong);
  });

  it("needs a name, so an empty form cannot match the first account", async () => {
    expect((await signIn({ password: "secret1" })).status).toBe(400);
  });

  it("turns an old plain-text password into a hash", async () => {
    await api.db().user.update({ where: { id: asha.id }, data: { password: "oldplain" } });
    expect((await signIn({ username: "asha", password: "oldplain" })).status).toBe(200);
    expect(isHashed((await api.db().user.findUnique({ where: { id: asha.id } })).password)).toBe(true);
    expect((await signIn({ username: "asha", password: "oldplain" })).status).toBe(200);
  });

  it("lasts 30 days", async () => {
    const days = ((decode(asha.token).payload.exp as number) - Date.now() / 1000) / 86400;
    expect(Math.round(days)).toBe(30);
    const old = await sign({ id: asha.id, exp: 1 }, env.JWT_SECRET);
    expect((await call("GET", "/blog/drafts", old)).status).toBe(401);
  });
});

describe("settings", () => {
  const update = (body: object) => call("PUT", "/user/update", asha.token, body);

  it("rename the author on old posts and comments", async () => {
    const post = await write(asha.token, "Hello");
    await call("POST", `/blog/${post.id}/comment`, asha.token, { comment: "Mine" });
    expect((await update({ name: "Asha Rao" })).body.data.user.name).toBe("Asha Rao");
    expect((await call("GET", `/blog/b/${post.id}`)).body.data.blog.authorName).toBe("Asha Rao");
    expect((await call("GET", `/blog/${post.id}/comments`)).body.data.comments[0].authorName).toBe("Asha Rao");
  });

  it("can clear the bio, and keep your own username", async () => {
    await update({ bio: "Writer" });
    expect((await update({ bio: "", username: "asha" })).body.data.user.bio).toBe("");
  });

  it("refuse a name that someone else has, and a wrong email", async () => {
    await signUp("ravi");
    expect((await update({ username: "ravi" })).status).toBe(400);
    expect((await update({ email: "not-an-email" })).status).toBe(400);
  });

  it("cannot change the password without the old one", async () => {
    await update({ password: "hacked1" });
    expect((await signIn({ username: "asha", password: "secret1" })).status).toBe(200);
    const change = (oldPassword: string) =>
      call("PUT", "/user/password", asha.token, { oldPassword, newPassword: "secret2" });
    expect((await change("wrong12")).status).toBe(400);
    expect((await change("secret1")).status).toBe(200);
    expect((await signIn({ username: "asha", password: "secret2" })).status).toBe(200);
  });
});

describe("public profile", () => {
  it("shows no email or password", async () => {
    const { body } = await call("GET", "/user/u/asha");
    expect(Object.keys(body.data.user).sort()).toEqual(["bio", "id", "name", "pronouns", "username"]);
    expect((await call("GET", "/user/u/nobody")).status).toBe(404);
  });
});

describe("deleting an account", () => {
  it("removes what the person wrote and corrects the totals on other posts", async () => {
    const ravi = await signUp("ravi");
    const kept = await write(ravi.token, "Ravi's post");
    await write(asha.token, "Asha's post");
    for (const { token } of [asha, ravi]) {
      await call("POST", `/blog/${kept.id}/like`, token);
      await call("POST", `/blog/${kept.id}/comment`, token, { comment: "Hi" });
    }

    expect((await call("DELETE", "/user/delete", asha.token)).status).toBe(200);
    const feed = await call("GET", "/blog/blogs");
    expect(titles(feed)).toEqual(["Ravi's post"]);
    expect(feed.body.data.blogs[0]).toMatchObject({ likesCount: 1, comentCount: 1 });
    // the old token still has a valid signature, but the account is gone
    expect((await call("POST", "/blog/create", asha.token, { title: "Ghost", content: "Boo" })).status).toBe(404);
    expect((await call("POST", `/blog/${kept.id}/like`, asha.token)).status).toBe(404);
  });
});
