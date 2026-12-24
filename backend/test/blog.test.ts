import { sign } from "hono/jwt";
import { beforeEach, describe, expect, it } from "vitest";
import { titles, useApi } from "./helpers";

const api = useApi();
const { call, signUp, write } = api;
let asha: { token: string; id: string };
let ravi: { token: string; id: string };
let post: any;
let draft: any;

beforeEach(async () => {
  asha = await signUp("asha", "Asha");
  ravi = await signUp("ravi", "Ravi");
  post = await write(asha.token, "Hello", { tags: ["Greetings"] });
  draft = await write(asha.token, "Secret", { published: false });
});

const editorText = (words: number) =>
  JSON.stringify({ blocks: [{ type: "paragraph", data: { text: Array(words).fill("<b>word</b>").join(" ") } }] });

describe("signing in", () => {
  it("is needed for everything that changes or shows private data", async () => {
    const calls = [
      call("POST", "/blog/create", undefined, {}),
      call("PUT", "/blog", undefined, {}),
      call("DELETE", `/blog/${post.id}`),
      call("POST", `/blog/${post.id}/like`),
      call("POST", `/blog/${post.id}/bookmark`),
      call("POST", `/blog/${post.id}/comment`, undefined, { comment: "Hi" }),
      call("DELETE", `/blog/${post.id}/comment/any`),
      call("GET", "/blog/drafts"),
      call("GET", "/blog/bookmarks"),
      call("GET", "/blog/bookmarks/ids"),
      call("POST", "/image"),
    ];
    for (const { status } of await Promise.all(calls)) expect(status).toBe(401);
  });

  it("rejects a token signed with another secret", async () => {
    const fake = await sign({ id: asha.id }, "wrong");
    expect((await call("POST", `/blog/${post.id}/like`, fake)).status).toBe(401);
  });
});

describe("posts", () => {
  it("can be created and then read, with the author's username", async () => {
    const { body } = await call("GET", `/blog/b/${post.id}`);
    expect(body.data.blog).toMatchObject({ title: "Hello", authorName: "Asha", authorUsername: "asha", tags: ["greetings"] });
  });

  it("can be edited only by their author", async () => {
    const change = { id: post.id, title: "Changed", content: "New text", published: true };
    expect((await call("PUT", "/blog", ravi.token, change)).status).toBe(403);
    expect((await call("PUT", "/blog", asha.token, change)).status).toBe(200);
    const { blog } = (await call("GET", `/blog/b/${post.id}`)).body.data;
    expect(blog).toMatchObject({ title: "Changed", tags: ["greetings"] }); // topics not sent stay
  });

  it("count reading time from words, not from formatting", async () => {
    const long = await write(asha.token, "Long", { content: editorText(401) });
    expect((await call("GET", `/blog/b/${long.id}`)).body.data.blog.readTime).toBe(3);
    expect((await call("GET", `/blog/b/${post.id}`)).body.data.blog.readTime).toBe(1);
  });

  it("explain wrong input with a 400", async () => {
    const wrong = await call("POST", "/blog/create", asha.token, { title: "x", content: "Some text" });
    expect(wrong).toMatchObject({ status: 400, body: { message: "Write a title of at least 3 characters" } });
    const res = await api.request("/blog/create", { method: "POST", body: "{", headers: { Authorization: `Bearer ${asha.token}` } });
    expect(res.status).toBe(400);
  });

  it("refuse a cover image that is not a web address", async () => {
    const input = { title: "Cover", content: "Some text", image: "javascript:alert(1)" };
    expect((await call("POST", "/blog/create", asha.token, input)).status).toBe(400);
  });

  it("can be deleted only by their author, with everything attached", async () => {
    await call("POST", `/blog/${post.id}/like`, ravi.token);
    await call("POST", `/blog/${post.id}/bookmark`, ravi.token);
    await call("POST", `/blog/${post.id}/comment`, ravi.token, { comment: "Nice" });
    expect((await call("DELETE", `/blog/${post.id}`, ravi.token)).status).toBe(403);
    expect((await call("DELETE", `/blog/${post.id}`, asha.token)).status).toBe(200);
    expect((await call("GET", `/blog/b/${post.id}`)).status).toBe(404);
    expect(await api.db().comment.count()).toBe(0);
  });
});

describe("topics", () => {
  it("are cleaned, and limited to five", async () => {
    const made = await write(asha.token, "Tagged", { tags: [" #React ", "react", "", "Node JS"] });
    expect(made.tags).toEqual(["react", "node js"]);
    const tags = ["a", "b", "c", "d", "e", "f"];
    expect((await call("POST", "/blog/create", asha.token, { title: "Many", content: "Some text", tags })).status).toBe(400);
  });

  it("filter the feed", async () => {
    await write(asha.token, "Other", { tags: ["food"] });
    expect(titles(await call("GET", "/blog/blogs?tag=Greetings"))).toEqual(["Hello"]);
  });
});

describe("the feed", () => {
  it("comes in pages of ten, newest first, without the post text", async () => {
    for (let i = 1; i <= 10; i++) await write(asha.token, `Post ${i}`);
    const first = await call("GET", "/blog/blogs");
    const second = await call("GET", "/blog/blogs?page=2");
    expect(titles(first)).toHaveLength(10);
    expect(titles(first)[0]).toBe("Post 10");
    expect(first.body.data.hasMore).toBe(true);
    expect(first.body.data.blogs[0]).not.toHaveProperty("content");
    expect(titles(second)).toEqual(["Hello"]);
    expect(second.body.data.hasMore).toBe(false);
  });

  it("treats a strange page number as the first page", async () => {
    for (const page of ["0", "-3", "abc", "1.5"]) {
      expect(titles(await call("GET", `/blog/blogs?page=${page}`))).toEqual(["Hello"]);
    }
  });
});

describe("search", () => {
  const search = async (q: string) => titles(await call("GET", `/blog/blogs?q=${encodeURIComponent(q)}`));

  it("finds titles, subtitles, authors and topics in any letter case", async () => {
    await write(ravi.token, "Cooking rice", { subHeading: "A slow method" });
    expect(await search("HELLO")).toEqual(["Hello"]);
    expect(await search("slow")).toEqual(["Cooking rice"]);
    expect(await search("ravi")).toEqual(["Cooking rice"]);
    expect(await search("#greetings")).toEqual(["Hello"]);
    expect(await search("ravi rice")).toEqual(["Cooking rice"]);
    expect(await search("asha rice")).toEqual([]);
  });

  it("never finds drafts, and treats % and _ as ordinary characters", async () => {
    expect(await search("Secret")).toEqual([]);
    expect(await search("%")).toEqual([]);
    expect(await search("_")).toEqual([]);
    await write(asha.token, "Save 100% today");
    expect(await search("100%")).toEqual(["Save 100% today"]);
  });
});

describe("drafts", () => {
  it("stay out of the feed, the profile, bookmarks and direct links", async () => {
    expect(titles(await call("GET", "/blog/blogs"))).toEqual(["Hello"]);
    expect(titles(await call("GET", "/blog/u/asha"))).toEqual(["Hello"]);
    for (const token of [undefined, ravi.token]) {
      expect((await call("GET", `/blog/b/${draft.id}`, token)).status).toBe(404);
    }
    expect((await call("GET", `/blog/${draft.id}/comments`)).status).toBe(404);
    expect((await call("POST", `/blog/${draft.id}/bookmark`, ravi.token)).status).toBe(404);
    expect((await call("DELETE", `/blog/${draft.id}`, ravi.token)).status).toBe(404);
  });

  it("open for their author and can be published with today's date", async () => {
    await api.db().post.update({ where: { id: draft.id }, data: { publishDate: new Date("2020-01-01") } });
    expect(titles(await call("GET", "/blog/drafts", asha.token))).toEqual(["Secret"]);
    expect(titles(await call("GET", "/blog/drafts", ravi.token))).toEqual([]);
    expect((await call("GET", `/blog/b/${draft.id}`, asha.token)).status).toBe(200);

    await call("PUT", "/blog", asha.token, { id: draft.id, title: "Secret", content: "Now ready", published: true });
    const { blog } = (await call("GET", `/blog/b/${draft.id}`)).body.data;
    expect(new Date(blog.publishDate).getFullYear()).toBeGreaterThan(2020);
  });
});

describe("likes", () => {
  it("tell a reader whether they liked the post", async () => {
    expect((await call("GET", `/blog/${post.id}/like`)).status).toBe(401);
    expect((await call("GET", `/blog/${post.id}/like`, ravi.token)).body.data).toEqual({ liked: false, likesCount: 0 });
    await call("POST", `/blog/${post.id}/like`, ravi.token);
    expect((await call("GET", `/blog/${post.id}/like`, ravi.token)).body.data).toEqual({ liked: true, likesCount: 1 });
    expect((await call("GET", `/blog/${post.id}/like`, asha.token)).body.data.liked).toBe(false);
    expect((await call("GET", `/blog/${draft.id}/like`, asha.token)).status).toBe(404);
  });

  it("count each person once and can be taken back", async () => {
    expect((await call("POST", `/blog/${post.id}/like`, asha.token)).body.data).toEqual({ liked: true, likesCount: 1 });
    expect((await call("POST", `/blog/${post.id}/like`, ravi.token)).body.data).toEqual({ liked: true, likesCount: 2 });
    expect((await call("POST", `/blog/${post.id}/like`, asha.token)).body.data).toEqual({ liked: false, likesCount: 1 });
  });
});

describe("bookmarks", () => {
  it("belong to one person and can be taken back", async () => {
    expect((await call("POST", `/blog/${post.id}/bookmark`, ravi.token)).body.data).toEqual({ bookmarked: true });
    expect(titles(await call("GET", "/blog/bookmarks", ravi.token))).toEqual(["Hello"]);
    expect((await call("GET", "/blog/bookmarks/ids", ravi.token)).body.data.ids).toEqual([post.id]);
    expect(titles(await call("GET", "/blog/bookmarks", asha.token))).toEqual([]);
    expect((await call("POST", `/blog/${post.id}/bookmark`, ravi.token)).body.data).toEqual({ bookmarked: false });
    expect((await call("POST", "/blog/missing/bookmark", ravi.token)).status).toBe(404);
  });
});

describe("comments", () => {
  it("show the writer's name and update the count", async () => {
    const { status, body } = await call("POST", `/blog/${post.id}/comment`, ravi.token, { comment: "  Nice post  " });
    expect(status).toBe(201);
    expect(body.data.comment).toMatchObject({ content: "Nice post", authorName: "Ravi" });
    expect((await call("GET", `/blog/b/${post.id}`)).body.data.blog.comentCount).toBe(1);
    expect((await call("GET", `/blog/${post.id}/comments`)).body.data.comments).toHaveLength(1);
  });

  it("cannot be blank", async () => {
    expect((await call("POST", `/blog/${post.id}/comment`, ravi.token, { comment: "   " })).status).toBe(400);
  });

  it("can be deleted only by the person who wrote them", async () => {
    const { body } = await call("POST", `/blog/${post.id}/comment`, ravi.token, { comment: "Mine" });
    const path = `/blog/${post.id}/comment/${body.data.comment.id}`;
    expect((await call("DELETE", path, asha.token)).status).toBe(403);
    expect((await call("DELETE", path, ravi.token)).status).toBe(200);
    expect((await call("GET", `/blog/b/${post.id}`)).body.data.blog.comentCount).toBe(0);
  });
});

describe("pictures", () => {
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0]);
  const upload = async (data: Uint8Array) => {
    const res = await api.request("/image", { method: "POST", body: data as BodyInit, headers: { Authorization: `Bearer ${asha.token}` } });
    return { status: res.status, body: (await res.json()) as any };
  };
  const open = (url: string) => api.request(new URL(url).pathname.replace("/api/v1", ""));

  it("come back exactly as they were sent", async () => {
    const { status, body } = await upload(png);
    expect(status).toBe(201);
    const res = await open(body.data.url);
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(png);
  });

  it("must really be pictures, and not too large", async () => {
    expect((await upload(new TextEncoder().encode("<svg onload=alert(1)>"))).status).toBe(400);
    const large = new Uint8Array(500_001);
    large.set(png);
    expect((await upload(large)).status).toBe(413);
  });

  it("stop at 40 a day for one person", async () => {
    await api.db().image.createMany({ data: Array(40).fill({ type: "image/png", data: png, userId: asha.id }) });
    expect((await upload(png)).status).toBe(429);
  });

  it("go with their post, unless another post uses them", async () => {
    const { url } = (await upload(png)).body.data;
    const one = await write(asha.token, "One", { image: url });
    const two = await write(asha.token, "Two", { content: `{"blocks":[{"type":"image","data":{"file":{"url":"${url}"}}}]}` });
    await call("DELETE", `/blog/${one.id}`, asha.token);
    expect((await open(url)).status).toBe(200);
    await call("DELETE", `/blog/${two.id}`, asha.token);
    expect((await open(url)).status).toBe(404);
  });
});
