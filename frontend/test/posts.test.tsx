import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AllBlogs from "../src/component/AllBlogs/AllBlogs";
import OtherOptions from "../src/component/Blogs/BlogSection/OtherOptions";
import WritePopup from "../src/component/Write/WritePopup";
import { useAuthStore } from "../src/store/authState";
import { useBookmarkStore } from "../src/store/bookmarkState";
import { useEditorStore } from "../src/store/editorState";
import { useIsAuthStore } from "../src/store/isAuthState";

const reply = (data: unknown) => ({ data: { data } });
const summary = (id: string) => ({
  id, title: `Post ${id}`, subHeading: "", image: null, tags: [], published: true, authorId: "you", authorName: "You",
  authorUsername: "you", publishDate: "2026-01-01", readTime: 1, likesCount: 0, comentCount: 0,
});

const get = vi.spyOn(axios, "get");
const post = vi.spyOn(axios, "post");
const put = vi.spyOn(axios, "put");

beforeEach(() => {
  vi.resetAllMocks();
  window.scrollTo = vi.fn() as never;
  localStorage.clear();
  useIsAuthStore.setState({ isAuth: true, user: { id: "me", name: "Me" } });
  useAuthStore.setState({ isVisible: false });
  useBookmarkStore.setState({ ids: [] });
  useEditorStore.setState({ editing: null, readDraft: null });
});
afterEach(cleanup);

describe("the feed", () => {
  const open = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <AllBlogs />
      </MemoryRouter>
    );

  it("loads more posts and shows a repeated one once", async () => {
    get.mockResolvedValueOnce(reply({ blogs: [summary("1"), summary("2")], hasMore: true }));
    get.mockResolvedValueOnce(reply({ blogs: [summary("2"), summary("3")], hasMore: false }));
    open("/explore");
    fireEvent.click(await screen.findByText("Show more posts"));
    await screen.findByText("Post 3");
    expect(screen.getAllByText("Post 2")).toHaveLength(1);
    expect(screen.queryByText("Show more posts")).toBeNull();
  });

  it("sends the search from the address, and says when nothing matches", async () => {
    get.mockResolvedValue(reply({ blogs: [], hasMore: false }));
    open("/explore?q=rice");
    await screen.findByText(/No posts match/);
    expect(get.mock.calls[0][1]?.params).toMatchObject({ q: "rice", page: 1 });
  });

  it("offers to try again when it fails, instead of saying there are no posts", async () => {
    get.mockRejectedValueOnce(new Error("offline"));
    get.mockResolvedValueOnce(reply({ blogs: [summary("1")], hasMore: false }));
    open("/explore");
    const button = await screen.findByText("Try again");
    expect(screen.queryByText(/No posts yet/)).toBeNull();
    fireEvent.click(button);
    await screen.findByText("Post 1");
  });
});

describe("saving a post for later", () => {
  it("asks a guest to sign in", () => {
    useIsAuthStore.setState({ isAuth: false, user: {} });
    render(<OtherOptions postId="1" title="Post" />);
    fireEvent.click(screen.getByLabelText("Save this post"));
    expect(useAuthStore.getState().isVisible).toBe(true);
    expect(post).not.toHaveBeenCalled();
  });

  it("shows the same state everywhere the post appears", async () => {
    post.mockResolvedValue(reply({ bookmarked: true }));
    render(<><OtherOptions postId="1" title="Post" /><OtherOptions postId="1" title="Post" /></>);
    fireEvent.click(screen.getAllByLabelText("Save this post")[0]);
    await waitFor(() => expect(screen.getAllByLabelText("Remove from saved posts")).toHaveLength(2));
  });
});

describe("publishing", () => {
  const draft = { title: "My title", subHeading: "Intro", content: '{"blocks":[]}' };
  const open = () =>
    render(
      <MemoryRouter initialEntries={["/write"]}>
        <Routes>
          <Route path="/write" element={<WritePopup draft={draft} onClose={() => {}} />} />
          <Route path="*" element={<p>Left the editor</p>} />
        </Routes>
      </MemoryRouter>
    );

  it("sends the topics, also one that was typed without Enter", async () => {
    post.mockResolvedValue(reply({ id: "9" }));
    localStorage.setItem("draft:new", "{}");
    open();
    const topic = screen.getByLabelText(/topics/);
    fireEvent.change(topic, { target: { value: "#React" } });
    fireEvent.keyDown(topic, { key: "Enter" });
    fireEvent.change(topic, { target: { value: "hono" } });
    fireEvent.click(screen.getByText("Publish now"));
    await screen.findByText("Left the editor");
    expect(post.mock.calls[0][1]).toMatchObject({ title: "My title", tags: ["react", "hono"], published: true });
    expect(localStorage.getItem("draft:new")).toBeNull();
  });

  it("keeps the text and says why when it fails", async () => {
    post.mockRejectedValue(new Error("offline"));
    localStorage.setItem("draft:new", "{}");
    open();
    await act(async () => fireEvent.click(screen.getByText("Save as draft")));
    expect(screen.getByRole("alert").textContent).toMatch(/try again/);
    expect(localStorage.getItem("draft:new")).toBe("{}");
  });

  it("can turn a public post back into a draft", async () => {
    put.mockResolvedValue(reply({ id: "1" }));
    useEditorStore.setState({ editing: { ...summary("1"), content: "" } });
    open();
    fireEvent.click(screen.getByText("Unpublish and keep as draft"));
    await screen.findByText("Left the editor");
    expect(put.mock.calls[0][1]).toMatchObject({ id: "1", published: false });
  });
});
