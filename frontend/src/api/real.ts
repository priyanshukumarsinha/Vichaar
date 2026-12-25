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