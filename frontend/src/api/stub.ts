import stubBlogs from "../data/stubBlogs.json";
import stubUser from "../data/stubUser.json";
import stubPost from "../data/stubPost.json";
import { CreatePostType, SignupType } from "vichaar-common";

export const getAllBlogs = async () => {
    return stubBlogs;
};

export const getBlogById = async (id: string) => {
    const blog = stubBlogs.find((blog) => blog.id === id);
    if (!blog) {
        throw new Error("Blog not found");
    }
    return { ...blog, content: JSON.parse(blog.content) };
};

export const signInUser = async (_identifier: string, _password: string) => {

    localStorage.setItem("token", stubUser.token);
    localStorage.setItem("user", JSON.stringify(stubUser.user));

    return stubUser;
};

export const signUpUser = async (_data: SignupType) => {

    localStorage.setItem("token", stubUser.token);
    localStorage.setItem("user", JSON.stringify(stubUser.user));

    return stubUser;
};

export const publishBlog = async (data: CreatePostType) => {
    const token = localStorage.getItem("token");
    if (!token) {
        throw new Error("User is not authenticated");
    }

    // Simulate a successful blog creation
    console.log("Blog created successfully with data:", data);
    localStorage.removeItem("blog");
    localStorage.removeItem("heading");
    localStorage.removeItem("subHeading");

    return stubPost;
};