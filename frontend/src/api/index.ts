import { 
    getAllBlogs as getAllRealBlogs,
    getBlogById as getBlogByIdReal,
    signInUser as signInUserReal
} from "./real";
import { 
    getAllBlogs as getAllStubBlogs,
    getBlogById as getBlogByIdStub,
    signInUser as signInUserStub
} from "./stub";


const useStub = import.meta.env.VITE_USE_STUB === "true";

export const getAllBlogs = useStub ? getAllStubBlogs : getAllRealBlogs;
export const getBlogById = useStub ? getBlogByIdStub : getBlogByIdReal;
export const signInUser = useStub ? signInUserStub : signInUserReal;