import { Context } from "hono";
import { jsonResponse } from "../utils/jsonResponse";
import { sign } from "hono/jwt";
import { z } from "zod";

import { hashPassword, isHashed, verifyPassword } from "../utils/password";

import { signinInput, signupInput } from "vichaar-common";

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(3).optional(),
  password: z.string().min(6),
  username: z.string().min(3),
});

export const createUser = async (c: Context) => {
  const prisma = c.get("prisma");

  try {
    // ✅ Parse Request Data
    const body = await c.req.json();
    const parsed = createUserSchema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse(
        c,
        400,
        "error",
        "Invalid Email, Password or Username",
        {
          errors: parsed.error.flatten().fieldErrors, // 🔹 Simplify zod errors
        }
      );
    }

    // ✅ Check if User Exists
    const existingUser = await prisma.user.findFirst({
      where: {
        // ✅ `where` is required
        OR: [{ email: body.email }, { username: body.username }],
      },
    });

    if (existingUser) {
      return jsonResponse(c, 400, "error", "User already exists");
    }

    // ✅ Create New User, using only the validated fields
    const user = await prisma.user.create({
      data: {
        ...parsed.data,
        password: await hashPassword(parsed.data.password),
      },
    });

    // JWT
    const token = await sign({ id: user.id }, c.env.JWT_SECRET).catch((err) => {
      console.error("JWT Signing Error:", err);
      return null;
    });

    if (!token) {
      return jsonResponse(c, 500, "error", "JWT Generation Failed");
    }

    return jsonResponse(c, 201, "success", "User created", {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
      },
      token,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};

const loginUserSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().min(6),
  username: z.string().min(3).optional(),
});

export const loginUser = async (c: Context) => {
  const prisma = c.get("prisma");

  try {
    // parsing request data
    const body = await c.req.json();
    const parsed = loginUserSchema.safeParse(body);

    body.email = body.email || body.username;

    if (!parsed.success) {
      return jsonResponse(c, 400, "error", "Invalid data", {
        errors: parsed.error.flatten().fieldErrors, // 🔹 Simplify zod errors
      });
    }

    // find user by email if email is provided
    // else find user by username if username is provided
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: body.email }, { username: body.email }],
      },
      include: {
        posts: true, // Include posts in the response
      },
    });

    //  check if user exists
    if (!user) {
      return jsonResponse(
        c,
        400,
        "error",
        "User with this email does not exist"
      );
    }

    //   compare password
    const isPasswordCorrect = await verifyPassword(
      body.password,
      user.password
    );

    if (!isPasswordCorrect) {
      return jsonResponse(c, 400, "error", "Incorrect Password, Try Again!!");
    }

    // replace an old plain-text password with a hash
    if (!isHashed(user.password)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { password: await hashPassword(body.password) },
      });
    }

    // jwt
    const token = await sign({ id: user.id }, c.env.JWT_SECRET).catch((err) => {
      console.error("JWT Signing Error:", err);
      return null;
    });

    if (!token) {
      return jsonResponse(c, 500, "error", "JWT Generation Failed");
    }

    delete user.password;

    //   response
    return jsonResponse(c, 200, "success", "User Logged in Successfully", {
      user,
      token,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};

const updateUserSchema = z.object({
  email: z.string().optional(),
  name: z.string().optional(),
  password: z.string().optional(),
  username: z.string().optional(),
  pronouns: z.string().optional(),
  bio: z.string().optional(),
});

export const updateUser = async (c: Context) => {
  // user can send either email or name or password or username
  // if email is sent, check if it is already taken
  // update the user

  const prisma = c.get("prisma");

  try {
    // parsing request data
    const body = await c.req.json();
    const parsed = updateUserSchema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse(c, 400, "error", "Invalid data", {
        errors: parsed.error.flatten().fieldErrors, // 🔹 Simplify zod errors
      });
    }

    const userId = c.get("userId");

    // find user
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // check if user exists
    if (!user) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    // check if email is already taken
    if (body.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: body.email },
      });

      if (existingUser) {
        return jsonResponse(c, 400, "error", "Email already taken");
      }
    }

    // check if username is already taken
    if (body.username) {
      const existingUser = await prisma.user.findUnique({
        where: { username: body.username },
      });

      if (existingUser) {
        return jsonResponse(c, 400, "error", "Username already taken");
      }
    }

    // update the user with changed fields
    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        email: body.email || user.email,
        name: body.name || user.name,
        password: body.password
          ? await hashPassword(body.password)
          : user.password,
        username: body.username || user.username,
        pronouns: body.pronouns || user.pronouns,
        bio: body.bio || user.bio,
      },
    });

    // hide password
    delete updatedUser.password;

    return jsonResponse(c, 200, "success", "User updated", {
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};

// delete user
export const deleteUser = async (c: Context) => {
  const prisma = c.get("prisma");
  try {
    const userId = c.get("userId");

    // delete user
    await prisma.user.delete({
      where: {
        id: userId,
      },
    });

    return jsonResponse(c, 200, "success", "User deleted");
  } catch (error) {
    console.error("Error deleting user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};

const changePasswordSchema = z.object({
  oldPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

// change password
export const changePassword = async (c: Context) => {
  const prisma = c.get("prisma");

  try {
    // parsing request data
    const body = await c.req.json();
    const parsed = changePasswordSchema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse(c, 400, "error", "Invalid data", {
        errors: parsed.error.flatten().fieldErrors, // 🔹 Simplify zod errors
      });
    }

    const userId = c.get("userId");

    // find user
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    // check if user exists
    if (!user) {
      return jsonResponse(c, 404, "error", "User not found");
    }

    // compare old password
    const isPasswordCorrect = await verifyPassword(
      body.oldPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return jsonResponse(c, 400, "error", "Incorrect Password");
    }

    // hash new password
    const hashedPassword = await hashPassword(body.newPassword);

    // update user password
    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password: hashedPassword,
      },
    });

    return jsonResponse(c, 200, "success", "Password updated");
  } catch (error) {
    console.error("Error deleting user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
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
    console.error("Error getting user:", error);
    return jsonResponse(c, 500, "error", "Internal Server Error");
  }
};
