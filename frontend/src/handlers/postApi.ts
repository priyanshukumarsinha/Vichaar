import axios from "axios";
import { BACKEND_URL } from "../constant";

export interface Post {
  id: string;
  title: string;
  subHeading: string;
  content: string;
  authorId: string;
  authorName: string;
  publishDate: string;
  readTime: string;
  likesCount: number;
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  publishDate: string;
}

const BLOG_URL = `${BACKEND_URL}/blog`;

// Sends the sign-in token with the request
const withToken = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export const getPost = async (id: string): Promise<Post> =>
  (await axios.get(`${BLOG_URL}/b/${id}`)).data.data.blog;

interface PostInput {
  title: string;
  subHeading: string;
  content: string;
  published: boolean;
}

export const createPost = (post: PostInput) =>
  axios.post(`${BLOG_URL}/create`, post, withToken());

export const updatePost = (id: string, post: PostInput) =>
  axios.put(BLOG_URL, { id, ...post }, withToken());

interface LikeStatus {
  liked: boolean;
  likesCount: number;
}

export const getLike = async (id: string): Promise<LikeStatus> =>
  (await axios.get(`${BLOG_URL}/${id}/like`, withToken())).data.data;

export const toggleLike = async (id: string): Promise<LikeStatus> =>
  (await axios.post(`${BLOG_URL}/${id}/like`, {}, withToken())).data.data;

export const getComments = async (id: string): Promise<Comment[]> =>
  (await axios.get(`${BLOG_URL}/${id}/comments`)).data.data.comments;

export const addComment = async (id: string, comment: string): Promise<Comment> =>
  (await axios.post(`${BLOG_URL}/${id}/comment`, { comment }, withToken())).data
    .data.comment;

export const deleteComment = (id: string, commentId: string) =>
  axios.delete(`${BLOG_URL}/${id}/comment/${commentId}`, withToken());

// The message to show a person when a request fails
export const errorMessage = (error: unknown) =>
  (axios.isAxiosError(error) && error.response?.data?.message) ||
  "Something went wrong. Please try again.";

export const isStatus = (error: unknown, status: number) =>
  axios.isAxiosError(error) && error.response?.status === status;
