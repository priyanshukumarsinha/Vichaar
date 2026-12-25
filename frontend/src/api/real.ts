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