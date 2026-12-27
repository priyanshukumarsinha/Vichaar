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

export const fetchUserData = async (_username: string) => {
    return stubUser.user;
};

export const getUserBlogs = async (_username: string) => {
    return stubUser.user.posts;
};

export const changePassword = async (_oldPassword: string, _newPassword: string) => {
    return 'Password changed successfully';
};

export const deleteAccount = async () => {
    return 'Account deleted successfully';
};

export const updateEmail = async (newEmail: string) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    user.email = newEmail;
    localStorage.setItem("user", JSON.stringify(user));
    return user;
}

export const updateUser = async (user: any) => {
    localStorage.setItem("user", JSON.stringify(user));
    return user;
}

export const updateUsername = async (newUsername: string) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    user.username = newUsername;
    localStorage.setItem("user", JSON.stringify(user));
    return user;
}