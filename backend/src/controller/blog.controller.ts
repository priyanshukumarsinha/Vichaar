import { Context } from "hono";
import { z } from "zod";
import { failed } from "../utils/failed";
import { jsonResponse } from "../utils/jsonResponse";
import { oneAtATime } from "../utils/oneAtATime";
import { paragraphsOf } from "../utils/postText";

const WORDS_PER_MINUTE = 200;
const POSTS_PER_PAGE = 10;

// Counts words, not the formatting around them
const readTimeOf = (content: string) => {
  const words = paragraphsOf(content).join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};

// "#React " and "react" are the same topic
const tagsSchema = z
  .array(z.string())
  .transform((tags) => [
    ...new Set(tags.map((tag) => tag.trim().replace(/^#+/, "").toLowerCase()).filter(Boolean)),
  ])
  .refine((tags) => tags.length <= 5, "Use up to 5 topics")
  .refine((tags) => tags.every((tag) => tag.length <= 30), "Keep each topic under 30 characters");

const blogSchema = z.object({
  title: z.string().trim().min(3, "Write a title of at least 3 characters").max(255, "The title is too long"),
  content: z.string().min(3, "Write something first").max(500_000, "The post is too long"),
  published: z.boolean().optional(),
  image: z.union([z.literal(""), z.string().regex(/^https?:\/\//, "The cover image needs a web address")]).optional(),
  subHeading: z.string().trim().max(300, "Keep the subtitle under 300 characters").optional(),
  tags: tagsSchema.optional(),
});

const withAuthor = { author: { select: { username: true } } };

// What readers get. The read time is worked out here, so older posts are right too.
const present = ({ author, ...post }: any) => ({
  ...post,
  authorUsername: author?.username,
  readTime: readTimeOf(post.content),
});

// One page of posts without their text, which only the post page needs
const listPosts = async (c: Context, where: object, orderBy: object[] = [{ publishDate: "desc" }, { id: "asc" }]) => {
  const page = Math.min(1000, Math.max(1, Math.floor(Number(c.req.query("page"))) || 1));
  const posts = await c.get("prisma").post.findMany({
    where,
    orderBy,
    include: withAuthor,
    skip: (page - 1) * POSTS_PER_PAGE,
    take: POSTS_PER_PAGE + 1, // one extra tells us whether there is another page
  });

  return jsonResponse(c, 200, "success", "Blogs fetched successfully", {
    blogs: posts.slice(0, POSTS_PER_PAGE).map((post: any) => ({ ...present(post), content: undefined })),
    hasMore: posts.length > POSTS_PER_PAGE,
  });
};

// create a post, or a draft when "published" is not true
export const createBlog = async (c: Context) => {
  try {
    const input = blogSchema.parse(await c.req.json());
    const prisma = c.get("prisma");
    const userId = c.get("userId");

    const author = await prisma.user.findUnique({ where: { id: userId } });

    if (!author) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    const post = await prisma.post.create({
      data: {
        title: input.title,
        content: input.content,
        published: input.published ?? false,
        authorId: userId,
        authorName: author.name || author.username,
        subHeading: input.subHeading ?? "",
        image: input.image || null,
        tags: input.tags ?? [],
        readTime: readTimeOf(input.content),
      },
    });

    return jsonResponse(c, 201, "success", "Post created successfully", post);
  } catch (error) {
    return failed(c, "creating post", error);
  }
};

// Finds a post for its author, or answers why it cannot be changed
const ownPost = async (c: Context, id: string) => {
  const post = await c.get("prisma").post.findUnique({ where: { id } });
  const isAuthor = post?.authorId === c.get("userId");

  if (!post || (!post.published && !isAuthor)) {
    return { refused: jsonResponse(c, 404, "error", "Post not found") };
  }
  if (!isAuthor) {
    return { refused: jsonResponse(c, 403, "error", "You can change only your own posts") };
  }
  return { post };
};

// edit, publish or unpublish your post
export const updateBlog = async (c: Context) => {
  try {
    const input = blogSchema
      .extend({ id: z.string(), published: z.boolean() })
      .parse(await c.req.json());

    const { post, refused } = await ownPost(c, input.id);
    if (refused) return refused;

    const updatedPost = await c.get("prisma").post.update({
      where: { id: post.id },
      data: {
        title: input.title,
        content: input.content,
        published: input.published,
        subHeading: input.subHeading ?? post.subHeading,
        image: input.image === undefined ? post.image : input.image || null,
        tags: input.tags ?? post.tags,
        readTime: readTimeOf(input.content),
        // a draft gets its date when it is published
        publishDate: !post.published && input.published ? new Date() : post.publishDate,
      },
    });

    return jsonResponse(c, 200, "success", "Post updated successfully", updatedPost);
  } catch (error) {
    return failed(c, "updating post", error);
  }
};

// delete your post, with its comments, likes, bookmarks and pictures
export const deleteBlog = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const { post, refused } = await ownPost(c, c.req.param("id")!);
    if (refused) return refused;

    await prisma.post.delete({ where: { id: post.id } });

    const pictures = new Set(`${post.image ?? ""} ${post.content}`.match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/g));
    for (const id of pictures) {
      // the same picture may be in another post
      const used = await prisma.post.count({
        where: { authorId: post.authorId, OR: [{ image: { contains: id } }, { content: { contains: id } }] },
      });
      if (!used) await prisma.image.deleteMany({ where: { id, userId: post.authorId } });
    }

    return jsonResponse(c, 200, "success", "Post deleted successfully");
  } catch (error) {
    return failed(c, "deleting post", error);
  }
};

// one post. A draft opens only for its author.
export const getBlog = async (c: Context) => {
  try {
    const blog = await c.get("prisma").post.findUnique({
      where: { id: c.req.param("id") },
      include: withAuthor,
    });

    // a draft looks the same as a missing post
    if (!blog || (!blog.published && blog.authorId !== c.get("userId"))) {
      return jsonResponse(c, 404, "error", "Blog Not Found!!");
    }

    return jsonResponse(c, 200, "success", "Blog Fetched Successfully!!", {
      blog: present(blog),
    });
  } catch (error) {
    return failed(c, "fetching post", error);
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

    const { liked, likesCount } = await oneAtATime(prisma, `post ${postId}`, async (tx) => {
      const removed = await tx.like.deleteMany({ where: { userId, postId } });
      if (removed.count === 0) await tx.like.create({ data: { userId, postId } });

      // count again instead of adding one, so the total corrects itself
      const likesCount = await tx.like.count({ where: { postId } });
      await tx.post.update({ where: { id: postId }, data: { likesCount } });
      return { liked: removed.count === 0, likesCount };
    });

    return jsonResponse(c, 200, "success", liked ? "Post liked" : "Like removed", {
      liked,
      likesCount,
    });
  } catch (error) {
    return failed(c, "liking post", error);
  }
};

const commentSchema = z.object({
  comment: z.string().trim().min(1, "Write a comment first").max(2000, "Keep the comment under 2,000 characters"),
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

    const newComment = await oneAtATime(prisma, `post ${postId}`, async (tx) => {
      const added = await tx.comment.create({
        data: {
          content: comment,
          postId,
          authorId: userId,
          authorName: author.name || author.username,
        },
      });
      const comentCount = await tx.comment.count({ where: { postId } });
      await tx.post.update({ where: { id: postId }, data: { comentCount } });
      return added;
    });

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

    await oneAtATime(prisma, `post ${postId}`, async (tx) => {
      await tx.comment.deleteMany({ where: { id: commentId } }); // a second click finds nothing to delete
      const comentCount = await tx.comment.count({ where: { postId } });
      await tx.post.update({ where: { id: postId }, data: { comentCount } });
    });

    return jsonResponse(c, 200, "success", "Comment deleted successfully");
  } catch (error) {
    return failed(c, "deleting comment", error);
  }
};

// published posts, newest first. "q" searches them and "tag" picks one topic.
export const getBlogs = async (c: Context) => {
  try {
    const q = (c.req.query("q") ?? "").trim().slice(0, 100);
    const tag = (c.req.query("tag") ?? "").trim().toLowerCase();

    // every word must match somewhere. % and _ have a meaning in SQL, so escape them.
    const words = q.split(/\s+/).filter(Boolean).map((word) => ({
      text: { contains: word.replace(/[\\%_]/g, "\\$&"), mode: "insensitive" },
      tag: word.replace(/^#+/, "").toLowerCase(),
    }));

    return await listPosts(c, {
      published: true,
      ...(tag && { tags: { has: tag } }),
      AND: words.map(({ text, tag }) => ({
        OR: [{ title: text }, { subHeading: text }, { authorName: text }, { tags: { has: tag } }],
      })),
    });
  } catch (error) {
    return failed(c, "fetching posts", error);
  }
};

// find the published blogs of a user by username
export const getUserBlogs = async (c: Context) => {
  try {
    const user = await c.get("prisma").user.findUnique({
      where: { username: c.req.param("username") },
    });

    if (!user) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    return await listPosts(c, { authorId: user.id, published: true });
  } catch (error) {
    return failed(c, "fetching user posts", error);
  }
};

// your own drafts
export const getDrafts = async (c: Context) => {
  try {
    return await listPosts(c, { authorId: c.get("userId"), published: false });
  } catch (error) {
    return failed(c, "fetching drafts", error);
  }
};

// the posts you saved
export const getBookmarks = async (c: Context) => {
  try {
    return await listPosts(c, { published: true, bookmarks: { some: { userId: c.get("userId") } } });
  } catch (error) {
    return failed(c, "fetching bookmarks", error);
  }
};

// only the ids, so every list can show which posts are saved
export const getBookmarkIds = async (c: Context) => {
  try {
    const bookmarks = await c.get("prisma").bookmark.findMany({ where: { userId: c.get("userId") } });
    return jsonResponse(c, 200, "success", "Bookmarks fetched successfully", {
      ids: bookmarks.map((bookmark: any) => bookmark.postId),
    });
  } catch (error) {
    return failed(c, "fetching bookmarks", error);
  }
};

// save a post for later, or remove it
export const bookmarkPost = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const userId = c.get("userId");
    const postId = c.req.param("id")!;

    const result = await oneAtATime(prisma, `bookmarks ${userId}`, async (tx) => {
      const removed = await tx.bookmark.deleteMany({ where: { userId, postId } });
      if (removed.count > 0) return "removed";

      const post = await tx.post.findUnique({ where: { id: postId } });
      if (!post || !post.published) return "missing";
      await tx.bookmark.create({ data: { userId, postId } });
      return "saved";
    });

    if (result === "missing") {
      return jsonResponse(c, 404, "error", "Post not found");
    }
    return jsonResponse(c, 200, "success", result === "removed" ? "Bookmark removed" : "Post saved", {
      bookmarked: result === "saved",
    });
  } catch (error) {
    return failed(c, "saving bookmark", error);
  }
};
