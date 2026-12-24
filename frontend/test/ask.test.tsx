import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axios from "axios";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Ask from "../src/component/Ask/Ask";
import { useAuthStore } from "../src/store/authState";
import { useIsAuthStore } from "../src/store/isAuthState";

const post = vi.spyOn(axios, "post");
const reply = (data: unknown) => ({ data: { data } });

const ask = (question: string) => {
  render(<Ask />, { wrapper: MemoryRouter });
  const box = screen.getByLabelText("Your question") as HTMLInputElement;
  fireEvent.change(box, { target: { value: question } });
  fireEvent.submit(box.form!);
  return box;
};

beforeEach(() => {
  vi.resetAllMocks();
  useIsAuthStore.setState({ isAuth: true, user: { id: "me" } });
  useAuthStore.setState({ isVisible: false });
});
afterEach(cleanup);

it("shows the answer as plain text and links the post it came from", async () => {
  const source = { postId: "p1", title: "Making tea", authorName: "Asha", excerpt: "Steep the tea" };
  post.mockResolvedValue(reply({ answer: "Four <b>minutes</b>.", sources: [source] }));
  ask("  How long?  ");
  await screen.findByText("Four <b>minutes</b>.");
  expect(screen.getByRole("link", { name: "Making tea" }).getAttribute("href")).toBe("/blog/p1");
  expect(post.mock.calls[0][1]).toEqual({ question: "How long?" });
});

it("says so when no post holds the answer", async () => {
  post.mockResolvedValue(reply({ answer: null, sources: [] }));
  ask("Capital of France?");
  await screen.findByText(/No post answers this yet/);
});

it("asks a guest to sign in and sends nothing", () => {
  useIsAuthStore.setState({ isAuth: false, user: {} });
  ask("How long?");
  expect(useAuthStore.getState().isVisible).toBe(true);
  expect(post).not.toHaveBeenCalled();
});

it("keeps the question and gives the reason when it fails", async () => {
  post.mockRejectedValue(new Error("offline"));
  const box = ask("How long?");
  await screen.findByRole("alert");
  expect(box.value).toBe("How long?");
});
