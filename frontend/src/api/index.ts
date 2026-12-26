import { 
    getAllBlogs as getAllRealBlogs,
    getBlogById as getBlogByIdReal,
    signInUser as signInUserReal,
    signUpUser as signUpUserReal,
    publishBlog as publishBlogReal
} from "./real";
import { 
    getAllBlogs as getAllStubBlogs,
    getBlogById as getBlogByIdStub,
    signInUser as signInUserStub,
    signUpUser as signUpUserStub,
    publishBlog as publishBlogStub
} from "./stub";


const useStub = import.meta.env.VITE_USE_STUB === "true";

export const getAllBlogs = useStub ? getAllStubBlogs : getAllRealBlogs;
export const getBlogById = useStub ? getBlogByIdStub : getBlogByIdReal;
export const signInUser = useStub ? signInUserStub : signInUserReal;
export const signUpUser = useStub ? signUpUserStub : signUpUserReal;
export const publishBlog = useStub ? publishBlogStub : publishBlogReal;