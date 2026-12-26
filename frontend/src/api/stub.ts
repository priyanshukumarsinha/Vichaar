import stubBlogs from "../data/stubBlogs.json";
import stubUser from "../data/stubUser.json";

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

export const signUpUser = async (_email: string, _name: string, _password: string) => {

    localStorage.setItem("token", stubUser.token);
    localStorage.setItem("user", JSON.stringify(stubUser.user));

    return stubUser;
};