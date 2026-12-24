import { Context } from "hono";
import { sign } from "hono/jwt";
import { z } from "zod";
import { failed } from "../utils/failed";
import { jsonResponse } from "../utils/jsonResponse";
import { hashPassword, isHashed, verifyPassword } from "../utils/password";

const SIGNED_IN_FOR = 30 * 24 * 60 * 60; // 30 days, in seconds

const email = z.string().trim().email("Enter a valid email address");
const name = z.string().trim().min(1, "Enter your name").max(60, "Keep the name under 60 characters");
const password = z.string().min(6, "Use a password of at least 6 characters").max(200, "The password is too long");
const username = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9_.-]{3,30}$/, "Use 3 to 30 letters, numbers, dots, dashes or underscores for the username");

const tokenFor = (c: Context, id: string) =>
  sign({ id, exp: Math.floor(Date.now() / 1000) + SIGNED_IN_FOR }, c.env.JWT_SECRET, "HS256");

// What the person sees about their own account. Never the password.
const account = ({ id, email, name, username, pronouns, bio }: any) => ({
  id, email, name, username, pronouns, bio,
});

// Two people can pick the same name at the same moment. The database stops the second.
const isTaken = (error: any) => error?.code === "P2002";

export const createUser = async (c: Context) => {
  try {
    const input = z.object({ email, name: name.optional(), password, username }).parse(await c.req.json());

    const user = await c.get("prisma").user.create({
      data: { ...input, name: input.name ?? input.username, password: await hashPassword(input.password) },
    });

    return jsonResponse(c, 201, "success", "User created", {
      user: account(user),
      token: await tokenFor(c, user.id),
    });
  } catch (error) {
    if (isTaken(error)) return jsonResponse(c, 400, "error", "That email or username is already taken");
    return failed(c, "creating user", error);
  }
};

// sign in with an email or a username
export const loginUser = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const input = z
      .object({ email: z.string().trim().optional(), username: z.string().trim().optional(), password: z.string() })
      .parse(await c.req.json());
    const login = input.email || input.username;

    if (!login || !input.password) {
      return jsonResponse(c, 400, "error", "Enter your email or username, and your password");
    }

    const user =
      (await prisma.user.findUnique({ where: { email: login } })) ??
      (await prisma.user.findUnique({ where: { username: login } }));

    // the same answer for both, so nobody can find out who has an account
    if (!user || !(await verifyPassword(input.password, user.password))) {
      return jsonResponse(c, 401, "error", "Wrong email, username or password");
    }

    // replace an old plain-text password with a hash
    if (!isHashed(user.password)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { password: await hashPassword(input.password) },
      });
    }

    return jsonResponse(c, 200, "success", "User Logged in Successfully", {
      user: account(user),
      token: await tokenFor(c, user.id),
    });
  } catch (error) {
    return failed(c, "signing in", error);
  }
};

// Send only what should change. An empty bio or pronouns clears it.
// Passwords change only through changePassword, which asks for the old one.
const updateUserSchema = z.object({
  email: email.optional(),
  name: name.optional(),
  username: username.optional(),
  pronouns: z.string().trim().max(30, "Keep the pronouns under 30 characters").optional(),
  bio: z.string().trim().max(500, "Keep the bio under 500 characters").optional(),
});

export const updateUser = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const id = c.get("userId");
    const data = updateUserSchema.parse(await c.req.json());

    if (!(await prisma.user.findUnique({ where: { id } }))) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    const user = await prisma.user.update({ where: { id }, data });

    // posts and comments keep a copy of the name
    if (data.name) {
      await prisma.post.updateMany({ where: { authorId: id }, data: { authorName: data.name } });
      await prisma.comment.updateMany({ where: { authorId: id }, data: { authorName: data.name } });
    }

    return jsonResponse(c, 200, "success", "User updated", { user: account(user) });
  } catch (error) {
    if (isTaken(error)) return jsonResponse(c, 400, "error", "That email or username is already taken");
    return failed(c, "updating user", error);
  }
};

// Deletes the account and everything it wrote. The database removes the posts,
// comments, likes, bookmarks and pictures that belong to it.
export const deleteUser = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const id = c.get("userId");

    const mine = { where: { OR: [{ likes: { some: { userId: id } } }, { comments: { some: { authorId: id } } }] } };
    const touched: { id: string }[] = await prisma.post.findMany({ ...mine, select: { id: true } });

    const { count } = await prisma.user.deleteMany({ where: { id } });
    if (count === 0) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    // correct the totals on other people's posts
    if (touched.length > 0) {
      const ids = JSON.stringify(touched.map((post) => post.id));
      await prisma.$executeRaw`
        UPDATE "Post" p SET
          "likesCount" = (SELECT count(*) FROM "Like" l WHERE l."postId" = p."id"),
          "comentCount" = (SELECT count(*) FROM "Comment" m WHERE m."postId" = p."id")
        WHERE p."id" IN (SELECT jsonb_array_elements_text(${ids}::text::jsonb))`;
    }

    return jsonResponse(c, 200, "success", "User deleted");
  } catch (error) {
    return failed(c, "deleting user", error);
  }
};

export const changePassword = async (c: Context) => {
  try {
    const prisma = c.get("prisma");
    const id = c.get("userId");
    const input = z.object({ oldPassword: z.string(), newPassword: password }).parse(await c.req.json());

    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    if (!(await verifyPassword(input.oldPassword, user.password))) {
      return jsonResponse(c, 400, "error", "The old password is wrong");
    }

    await prisma.user.update({
      where: { id },
      data: { password: await hashPassword(input.newPassword) },
    });

    return jsonResponse(c, 200, "success", "Password updated");
  } catch (error) {
    return failed(c, "changing password", error);
  }
};

// get user by username from params
export const getUserusername = async (c: Context) => {
  const prisma = c.get("prisma");
  try {
    // get username from params
    const username = c.req.param("username");

    // find user by username
    const user = await prisma.user.findFirst({
      where: {
        username,
      },
    });

    // check if user exists
    if (!user) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    // anyone can open this, so send only what a public profile shows
    const { id, name, pronouns, bio } = user;

    return jsonResponse(c, 200, "success", "User found", {
      user: { id, name, username, pronouns, bio },
    });
  } catch (error) {
    return failed(c, "getting user", error);
  }
};
