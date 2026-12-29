import axios from "axios";
import { BACKEND_URL } from "../constant";
import { CreatePostType, SignupType } from "vichaar-common";
import { User } from "../store/isAuthState";


export const getAllBlogs = async () => {
    try {
        const response = await axios.get(`${BACKEND_URL}/blog/blogs`);
        return response.data.data.blogs;
    } catch (error) {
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
    const savedUser = filterUserData(user);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(savedUser));

    return { token, user: savedUser };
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
    const savedUser = filterUserData(user);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(savedUser));

    return { token, user: savedUser };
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

        else {
            localStorage.removeItem("blog");
            localStorage.removeItem("heading");
            localStorage.removeItem("subHeading");
        }

        return response.data.data;
    } catch (error) {
        throw error;
    }
};

export const fetchUserData = async (username: string) => {
    try {
        const res = await axios.post(`${BACKEND_URL}/user/u/${username}`);
        const fetchedUser = res.data.data.user;
        return fetchedUser;

    } catch (error) {
        throw new Error("User not found");
    }
};

export const getUserBlogs = async (username: string) => {
    try {
        const res = await axios.get(`${BACKEND_URL}/blog/u/${username}`);
        return res.data.data.blogs;
    } catch (error) {
        throw new Error("Failed to fetch user blogs");
    }
};

export const changePassword = async (oldPassword: string, newPassword: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
        throw new Error("User is not authenticated");
    }

    try {
        const response = await axios.put(
            `${BACKEND_URL}/user/password`,
            { oldPassword, newPassword },
            {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (response.data.status !== "success") {
            throw new Error(response.data.message || "Password update failed");
        }

        return response.data;
    } catch (error: any) {
        const errorMessage =
            error?.response?.data?.message ||
            error.message ||
            "An unexpected error occurred.";
        throw new Error(errorMessage);
    }
}

export const deleteAccount = async () => {
    try {

        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not authenticated");

        const { data } = await axios.delete(`${BACKEND_URL}/user/delete`, {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
        });

        if (data.status !== "success") throw new Error(data.message || "Account deletion failed");

        // Clear user data on successful deletion
        localStorage.clear();
        return data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || error.message);
    }
};

export const updateUser = async (user: Partial<User>) => {
    try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("User not authenticated");

        const response = await fetch(`${BACKEND_URL}/user/update`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(user),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed");
        }

        const updatedUser = data.data.user;
        const savedUser = filterUserData(updatedUser);
        localStorage.setItem("user", JSON.stringify(savedUser));
        return savedUser;

    } catch (error: any) {
        throw new Error(error.response?.data?.message || error.message);
    }
}

const filterUserData = (user: any): User => {
    return {
        name: user.name,
        email: user.email,
        id: user.id,
        username: user.username,
        bio: user.bio,
        pronouns: user.pronouns,
    };
};

