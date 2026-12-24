import { Hono } from "hono";
import {
  bookmarkPost,
  commentOnPost,
  createBlog,
  deleteBlog,
  deleteComment,
  getBlog,
  getBlogs,
  getBookmarkIds,
  getBookmarks,
  getComments,
  getDrafts,
  getLike,
  getUserBlogs,
  likePost,
  updateBlog,
} from "../controller/blog.controller";
import { authMiddleware, optionalAuth } from "../middlewares/authMiddleware";

type Bindings = {
  DATABASE_URL: string;
  JWT_SECRET: string;
};

type Variables = {
  userId: string;
  prisma: object;
};

const blog = new Hono<{ Bindings: Bindings; Variables: Variables }>();

blog.post("/create", authMiddleware, createBlog);

blog.put("/", authMiddleware, updateBlog);

blog.get("/b/:id", optionalAuth, getBlog);

blog.get("/drafts", authMiddleware, getDrafts);

blog.get("/bookmarks", authMiddleware, getBookmarks);

blog.get("/bookmarks/ids", authMiddleware, getBookmarkIds);

blog.post("/:id/comment", authMiddleware, commentOnPost);

blog.get("/:id/comments", getComments);

blog.delete("/:id/comment/:commentId", authMiddleware, deleteComment);

blog.get("/:id/like", authMiddleware, getLike);

blog.post("/:id/like", authMiddleware, likePost);

blog.post("/:id/bookmark", authMiddleware, bookmarkPost);

blog.delete("/:id", authMiddleware, deleteBlog);

blog.get("/blogs", getBlogs);

blog.get("/u/:username", getUserBlogs);

export { blog };
