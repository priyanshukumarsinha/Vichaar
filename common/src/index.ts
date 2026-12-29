import { z } from "zod";

const signupInput = z.object({
  email: z.string().email("Please enter a valid email address"),
  name: z.string().min(3, { message: "Name should be atleast 3 characters" }).optional(),
  password: z.string().min(6, { message: "Password should be atleast 6 characters" }),
  username: z.string().min(3, { message: "Username should be atleast 3 characters" }),
});

type SignupType = z.infer<typeof signupInput>;

const signinInput = z.object({
  identifier: z.string().min(3, { message: "Enter a valid email or username"}),
  password: z
    .string()
    .min(6, { message: "Password should be atleast 6 characters" }),
});

type SigninType = z.infer<typeof signinInput>;

const createPostInput = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters long" }).max(100, { message: "Title must be at most 100 characters long" }),
  content: z.string().min(1, { message: "Content is required" }),
  published: z.boolean().optional(),
  image: z.string().url("The cover image must be a valid URL").optional(),
  subHeading: z.string().max(200, { message: "Sub-heading must be at most 200 characters long" }).optional()
});

type CreatePostType = z.infer<typeof createPostInput>;

const updatePostInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(3).max(100).optional(),
  content: z.string().min(10).optional(),
  published: z.boolean().optional(),
});

type UpdatePostType = z.infer<typeof updatePostInput>;

const updateUserInput = z.object({
  email: z.string().email("Please enter a valid email address"),
  name: z.string().min(3, { message: "Name should be atleast 3 characters" }).optional(),
  password: z.string().min(6, { message: "Password should be atleast 6 characters" }),
  username: z.string().min(3, { message: "Username should be atleast 3 characters" }),
  pronouns: z.string().optional(),
  bio: z.string().optional()
})

type UpdateUserType = z.infer<typeof updateUserInput>;

export {
  signupInput,
  signinInput,
  createPostInput,
  updatePostInput,
  updateUserInput
};

export type {
  SignupType,
  SigninType,
  CreatePostType,
  UpdatePostType,
  UpdateUserType
}
