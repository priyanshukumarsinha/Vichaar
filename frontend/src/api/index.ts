import { 
    getAllBlogs as getAllRealBlogs,
    getBlogById as getBlogByIdReal,
    signInUser as signInUserReal,
    signUpUser as signUpUserReal,
    publishBlog as publishBlogReal,
    fetchUserData as fetchUserDataReal,
    getUserBlogs as getUserBlogsReal,
    changePassword as changePasswordReal
} from "./real";
import { 
    getAllBlogs as getAllStubBlogs,
    getBlogById as getBlogByIdStub,
    signInUser as signInUserStub,
    signUpUser as signUpUserStub,
    publishBlog as publishBlogStub,
    fetchUserData as fetchUserDataStub,
    getUserBlogs as getUserBlogsStub,
    changePassword as changePasswordStub
} from "./stub";


const useStub = import.meta.env.VITE_USE_STUB === "true";

export const getAllBlogs = useStub ? getAllStubBlogs : getAllRealBlogs;
export const getBlogById = useStub ? getBlogByIdStub : getBlogByIdReal;
export const signInUser = useStub ? signInUserStub : signInUserReal;
export const signUpUser = useStub ? signUpUserStub : signUpUserReal;
export const publishBlog = useStub ? publishBlogStub : publishBlogReal;
export const fetchUserData = useStub ? fetchUserDataStub : fetchUserDataReal;
export const getUserBlogs = useStub ? getUserBlogsStub : getUserBlogsReal;
export const changePassword = useStub ? changePasswordStub : changePasswordReal;