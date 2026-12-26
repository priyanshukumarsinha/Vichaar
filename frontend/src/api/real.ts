import axios from "axios";
import { BACKEND_URL } from "../constant";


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

export const signUpUser = async (email: string, name: string, password: string) => {
    const { data } = await axios.post(`${BACKEND_URL}/user/signup`, {
        email,
        username: name,
        name,
        password,
      });

      if (data.status !== "success")
        throw new Error(data.message || "Signup failed");

      const { token, user } = data.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return {token, user};
};