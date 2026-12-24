import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Comments from "../src/component/Blogs/BlogSection/Comments";
import useLike from "../src/hooks/useLike";
import { useAuthStore } from "../src/store/authState";
import { useIsAuthStore } from "../src/store/isAuthState";

const reply = (data: unknown) => ({ data: { data } });
const mine = { id: "c1", content: "Mine", authorId: "me", authorName: "Me", publishDate: "2026-01-01" };
const theirs = { ...mine, id: "c2", content: "Theirs", authorId: "you", authorName: "You" };

const get = vi.spyOn(axios, "get");
const post = vi.spyOn(axios, "post");
const remove = vi.spyOn(axios, "delete");

beforeEach(() => {
  vi.resetAllMocks();
  useIsAuthStore.setState({ isAuth: true, user: { id: "me" } });
  useAuthStore.setState({ isVisible: false });
});
afterEach(cleanup);

describe("likes", () => {
  it("ask a guest to sign in and send nothing", async () => {
    useIsAuthStore.setState({ isAuth: false, user: {} });
    const { result } = renderHook(() => useLike("p1", 4));
    await act(() => result.current.onLike());
    expect(useAuthStore.getState().isVisible).toBe(true);
    expect(post).not.toHaveBeenCalled();
    expect(result.current.likesCount).toBe(4);
  });

  it("show what the server saved, and ignore a second fast click", async () => {
    get.mockResolvedValue(reply({ liked: false, likesCount: 4 }));
    post.mockResolvedValue(reply({ liked: true, likesCount: 5 }));
    const { result } = renderHook(() => useLike("p1", 4));
    const { onLike } = result.current;
    await act(async () => {
      onLike();
      onLike();
    });
    expect(result.current).toMatchObject({ liked: true, likesCount: 5 });
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("stay unchanged and explain when saving fails", async () => {
    get.mockResolvedValue(reply({ liked: false, likesCount: 4 }));
    post.mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useLike("p1", 4));
    await act(() => result.current.onLike());
    expect(result.current).toMatchObject({ liked: false, likesCount: 4 });
    expect(result.current.error).toMatch(/went wrong/);
  });
});

describe("comments", () => {
  it("offer delete only on your own", async () => {
    get.mockResolvedValue(reply({ comments: [mine, theirs] }));
    remove.mockResolvedValue({});
    const count = vi.fn();
    render(<Comments postId="p1" onCountChange={count} />);
    await screen.findByText("Theirs");
    expect(screen.getAllByText("Delete")).toHaveLength(1);
    fireEvent.click(screen.getByText("Delete"));
    await waitFor(() => expect(screen.queryByText("Mine")).toBeNull());
    expect(count).toHaveBeenLastCalledWith(1);
  });

  it("keep your text when saving fails", async () => {
    get.mockResolvedValue(reply({ comments: [] }));
    post.mockRejectedValue(new Error("offline"));
    render(<Comments postId="p1" onCountChange={() => {}} />);
    const box = screen.getByLabelText("Your comment") as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "Comment" }));
    await screen.findByRole("alert");
    expect(box.value).toBe("Hello");
  });
});
