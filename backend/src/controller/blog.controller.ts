import { Context } from "hono";
import { jsonResponse } from "../utils/jsonResponse";
import { createPostInput, updatePostInput } from "vichaar-common";
import { z } from "zod";

// Wrong input is the caller's mistake (400). Anything else is ours (500).
const failed = (c: Context, action: string, error: unknown) => {
  if (error instanceof z.ZodError) {
    return jsonResponse(c, 400, "error", "Please check the details you sent", {
      issues: error.issues.map((issue) => issue.message),
    });
  }
  console.error(`Error ${action}:`, error);
  return jsonResponse(c, 500, "error", "Internal Server Error");
};

const readTimeOf = (content: string) => Math.ceil(content.length / 200);

const blogSchema = z.object({
  title: z.string().min(3).max(255),
  content: z.string().min(3),
  published: z.boolean().optional(),
  image: z.string().optional(),
  subHeading: z.string().optional()
});

export const createBlog = async (c: Context) => {
  // Create a blog post
  try {
    const body = await c.req.json(); // Parse request body
    const validatedBody = blogSchema.parse(body); // Validate the request body
    const prisma = c.get("prisma");

    // Extract the user ID from the request
    const userId = c.get("userId");

    // get author name
    const author = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!author) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    // calculate read time
    const readTime = readTimeOf(validatedBody.content);

    // Create the blog post
    const post = await prisma.post.create({
      data: {
        title: validatedBody.title,
        content: validatedBody.content,
        published: validatedBody.published || false,
        authorId: userId,
        authorName: author?.name,
        subHeading: validatedBody.subHeading || "",
        image: validatedBody.image,
        readTime,
      },
    });

    if (!post) {
      return jsonResponse(c, 400, "error", "Failed to create post");
    }

    return jsonResponse(c, 201, "success", "Post created successfully", post);
  } catch (error) {
    return failed(c, "creating post", error);
  }
};

const updateBlogSchema = z.object({
  id: z.string(),
  title: z.string().min(3).max(255),
  content: z.string().min(3),
  published: z.boolean(),
  subHeading: z.string().optional(),
});

export const updateBlog = async (c: Context) => {
  // Update a blog post
  try {
    const body = await c.req.json(); // Parse request body
    const validatedBody = updateBlogSchema.parse(body); // Validate the request body

    const prisma = c.get("prisma");

    // Extract the user ID from the request
    const userId = c.get("userId");

    // check if blog post exists
    const post = await prisma.post.findUnique({
      where: {
        id: body.id,
      },
    });

    if (!post) {
      return jsonResponse(c, 404, "error", "Post not found");
    }

    // check if the user is the author of the post
    if (post.authorId !== userId) {
      return jsonResponse(c, 403, "error", "Unauthorized");
    }

    // Update the blog post
    const updatedPost = await prisma.post.update({
      where: {
        id: body.id,
      },
      data: {
        title: validatedBody.title,
        content: validatedBody.content,
        published: validatedBody.published,
        subHeading: validatedBody.subHeading ?? post.subHeading,
        readTime: readTimeOf(validatedBody.content),
      },
    });

    if (!updatedPost) {
      return jsonResponse(c, 400, "error", "Failed to update post");
    }

    return jsonResponse(
      c,
      200,
      "success",
      "Post updated successfully",
      updatedPost
    );
  } catch (error) {
    return failed(c, "updating post", error);
  }
};

export const getBlog = async (c: Context) => {
  try {
    const id = c.req.param("id"); // Extract the `id` from the URL
    const prisma = c.get("prisma");

    // check if id was provided
    if (!id) {
      return jsonResponse(c, 400, "error", "Id not Provided");
    }

    // check if blog exists
    const blog = await prisma.post.findUnique({
      where: {
        id,
      },
    });

    // a draft looks the same as a missing post
    if (!blog || !blog.published) {
      return jsonResponse(c, 404, "error", "Blog Not Found!!");
    }

    // return blog
    return jsonResponse(c, 200, "success", "Blog Fetched Successfully!!", {
      blog,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};

// has the signed-in user liked this post?
export const getLike = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const userId = c.get("userId");
    const postId = c.req.param("id");

    const post = await prisma.post.findUnique({ where: { id: postId } });

    if (!post || !post.published) {
      return jsonResponse(c, 404, "error", "Post not found");
    }

    const like = await prisma.like.findFirst({ where: { userId, postId } });

    return jsonResponse(c, 200, "success", "Like fetched successfully", {
      liked: !!like,
      likesCount: post.likesCount,
    });
  } catch (error) {
    return failed(c, "fetching like", error);
  }
};

// like a blog post, or take the like back
export const likePost = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const userId = c.get("userId");
    const postId = c.req.param("id");

    const post = await prisma.post.findUnique({ where: { id: postId } });

    if (!post || !post.published) {
      return jsonResponse(c, 404, "error", "Post not found");
    }

    const like = await prisma.like.findFirst({ where: { userId, postId } });

    if (like) {
      await prisma.like.delete({ where: { id: like.id } });
    } else {
      await prisma.like.create({ data: { userId, postId } });
    }

    // count again instead of adding one, so the total corrects itself
    const likesCount = await prisma.like.count({ where: { postId } });
    await prisma.post.update({ where: { id: postId }, data: { likesCount } });

    return jsonResponse(c, 200, "success", like ? "Like removed" : "Post liked", {
      liked: !like,
      likesCount,
    });
  } catch (error) {
    return failed(c, "liking post", error);
  }
};

const commentSchema = z.object({
  comment: z.string().trim().min(1).max(2000),
});

// comment on a blog post
export const commentOnPost = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const userId = c.get("userId");
    const postId = c.req.param("id");
    const { comment } = commentSchema.parse(await c.req.json());

    const post = await prisma.post.findUnique({ where: { id: postId } });

    if (!post || !post.published) {
      return jsonResponse(c, 404, "error", "Post not found");
    }

    const author = await prisma.user.findUnique({ where: { id: userId } });

    if (!author) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    const newComment = await prisma.comment.create({
      data: {
        content: comment,
        postId,
        authorId: userId,
        authorName: author.name || author.username,
      },
    });

    const comentCount = await prisma.comment.count({ where: { postId } });
    await prisma.post.update({ where: { id: postId }, data: { comentCount } });

    return jsonResponse(c, 201, "success", "Comment added successfully", {
      comment: newComment,
    });
  } catch (error) {
    return failed(c, "commenting on post", error);
  }
};

// get comments on a blog post, newest first
export const getComments = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const postId = c.req.param("id");

    const post = await prisma.post.findUnique({ where: { id: postId } });

    if (!post || !post.published) {
      return jsonResponse(c, 404, "error", "Post not found");
    }

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { publishDate: "desc" },
    });

    return jsonResponse(c, 200, "success", "Comments fetched successfully", {
      comments,
    });
  } catch (error) {
    return failed(c, "fetching comments", error);
  }
};

// delete your own comment
export const deleteComment = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const userId = c.get("userId");
    const postId = c.req.param("id");
    const commentId = c.req.param("commentId");

    const comment = await prisma.comment.findUnique({ where: { id: commentId } });

    if (!comment || comment.postId !== postId) {
      return jsonResponse(c, 404, "error", "Comment not found");
    }

    if (comment.authorId !== userId) {
      return jsonResponse(c, 403, "error", "Unauthorized");
    }

    await prisma.comment.delete({ where: { id: commentId } });

    const comentCount = await prisma.comment.count({ where: { postId } });
    await prisma.post.update({ where: { id: postId }, data: { comentCount } });

    return jsonResponse(c, 200, "success", "Comment deleted successfully");
  } catch (error) {
    return failed(c, "deleting comment", error);
  }
};

// get all blogs
export const getBlogs = async (c: Context) => {
  const prisma = c.get("prisma");
  try {
    // get all blogs sorted by time

    const blogs = await prisma.post.findMany({
      where: { published: true },
      orderBy: {
        publishDate: "desc",
      },
    });

    return jsonResponse(c, 200, "success", "Blogs fetched successfully", {
      blogs,
    });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};

// find all blogs of a user by username
export const getUserBlogs = async (c: Context) => {
  const prisma = c.get("prisma");
  try {
    // get username from params
    const username = c.req.param("username");

    // find user by username
    const user = await prisma.user.findUnique({
      where: {
        username,
      },
    });

    if (!user) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    // get all blogs of the user
    const blogs = await prisma.post.findMany({
      where: {
        authorId: user.id,
        published: true,
      },
    });

    return jsonResponse(c, 200, "success", "Blogs fetched successfully", {
      blogs,
    });
  } catch (error) {
    console.error("Error fetching user blogs:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};
