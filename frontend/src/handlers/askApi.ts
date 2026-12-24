import axios from "axios";
import { BACKEND_URL } from "../constant";
import { withToken } from "./postApi";

export interface Answer {
  answer: string | null; // null when no post holds the answer
  sources: { postId: string; title: string; authorName: string; excerpt: string }[];
}

export const askBlog = async (question: string): Promise<Answer> =>
  (
    await axios.post(
      `${BACKEND_URL}/ask`,
      { question },
      withToken()
    )
  ).data.data;
