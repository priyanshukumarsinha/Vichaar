import axios from "axios";
import { BACKEND_URL } from "../constant";
import { CreatePostType, SignupType } from "vichaar-common";


export const getAllBlogs = async () => {
    try {
        const response = await axios.get(`${BACKEND_URL}/blog/blogs`);
        return response.data.data.blogs;
    } catch (error) {
        console.error("Error fetching blogs:", error);
        throw error;
    }
};

export const getBlogById = async (id: string) => {
    try {
        const response = await axios.get(`${BACKEND_URL}/blog/b/${id}`);
        const blogData = response.data.data.blog;
        const content = JSON.parse(blogData.content);
        return { ...blogData, content };
    } catch (error) {
        console.error("Error fetching blog:", error);
        throw error;
    }
}

export const signInUser = async (identifier: string, password: string) => {
    const { data } = await axios.post(`${BACKEND_URL}/user/signin`, {
        email: identifier,
        password,
      });

      if (data.status !== "success")
        throw new Error(data.message || "Sign-in failed");

      const { token, user } = data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return {token, user};
};

export const signUpUser = async (userData: SignupType) => {
    const { data } = await axios.post(`${BACKEND_URL}/user/signup`, {
        email: userData.email,
        username: userData.name,
        name: userData.name,
        password: userData.password,
      });

      if (data.status !== "success")
        throw new Error(data.message || "Signup failed");

      const { token, user } = data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return {token, user};
};

export const publishBlog = async (data: CreatePostType) => {
    const token = localStorage.getItem("token");
    if (!token) {
        throw new Error("User is not authenticated");
    }

    const config = {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    };

    try {
        const response = await axios.post(
            `${BACKEND_URL}/blog/create`,
            data,
            config
        );

        if (response.data.status !== "success") {
            throw new Error(response.data.message || "Blog creation failed");
        }

        else{
            console.log("Blog created successfully");
            localStorage.removeItem("blog");
            localStorage.removeItem("heading");
            localStorage.removeItem("subHeading");
        }

        return response.data.data;
    } catch (error) {
        console.error("Error creating blog:", error);
        throw error;
    }
};