import axios from "axios";
import { BACKEND_URL } from "../constant";
import { getToken } from "../store/isAuthState";

// A post in a list. Only the post page gets the text.
export interface PostSummary {
  id: string;
  title: string;
  subHeading: string;
  image: string | null;
  tags: string[];
  published: boolean;
  authorId: string;
  authorName: string;
  authorUsername?: string;
  publishDate: string;
  readTime: number;
  likesCount: number;
  comentCount: number;
}

export interface Post extends PostSummary {
  content: string;
}

export interface PostPage {
  blogs: PostSummary[];
  hasMore: boolean;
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
export const withToken = () => {
  const token = getToken();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

const getPage = async (path: string, params: object): Promise<PostPage> =>
  (await axios.get(`${BLOG_URL}${path}`, { ...withToken(), params })).data.data;

export const getPosts = (page: number, filter: { q?: string; tag?: string } = {}) =>
  getPage("/blogs", { page, ...filter });

export const getUserPosts = (username: string, page: number) =>
  getPage(`/u/${encodeURIComponent(username)}`, { page });

export const getDrafts = (page: number) => getPage("/drafts", { page });

export const getSavedPosts = (page: number) => getPage("/bookmarks", { page });

export const getPost = async (id: string): Promise<Post> =>
  (await axios.get(`${BLOG_URL}/b/${encodeURIComponent(id)}`, withToken())).data.data.blog;

export interface PostInput {
  title: string;
  subHeading: string;
  content: string;
  published: boolean;
  image: string;
  tags: string[];
}

export const createPost = async (post: PostInput): Promise<Post> =>
  (await axios.post(`${BLOG_URL}/create`, post, withToken())).data.data;

export const updatePost = async (id: string, post: PostInput): Promise<Post> =>
  (await axios.put(BLOG_URL, { id, ...post }, withToken())).data.data;

export const deletePost = (id: string) => axios.delete(`${BLOG_URL}/${id}`, withToken());

interface LikeStatus {
  liked: boolean;
  likesCount: number;
}

export const getLike = async (id: string): Promise<LikeStatus> =>
  (await axios.get(`${BLOG_URL}/${id}/like`, withToken())).data.data;

export const toggleLike = async (id: string): Promise<LikeStatus> =>
  (await axios.post(`${BLOG_URL}/${id}/like`, {}, withToken())).data.data;

export const getBookmarkIds = async (): Promise<string[]> =>
  (await axios.get(`${BLOG_URL}/bookmarks/ids`, withToken())).data.data.ids;

export const toggleBookmark = async (id: string): Promise<boolean> =>
  (await axios.post(`${BLOG_URL}/${id}/bookmark`, {}, withToken())).data.data.bookmarked;

export const getComments = async (id: string): Promise<Comment[]> =>
  (await axios.get(`${BLOG_URL}/${id}/comments`)).data.data.comments;

export const addComment = async (id: string, comment: string): Promise<Comment> =>
  (await axios.post(`${BLOG_URL}/${id}/comment`, { comment }, withToken())).data
    .data.comment;

export const deleteComment = (id: string, commentId: string) =>
  axios.delete(`${BLOG_URL}/${id}/comment/${commentId}`, withToken());

// Saves a picture and returns its address
export const uploadImage = async (picture: Blob): Promise<string> =>
  (await axios.post(`${BACKEND_URL}/image`, picture, withToken())).data.data.url;

// The message to show a person when a request fails
export const errorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    if (!error.response) return "Vichaar could not be reached. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
};

export const isStatus = (error: unknown, status: number) =>
  axios.isAxiosError(error) && error.response?.status === status;
