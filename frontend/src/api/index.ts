import { 
    getAllBlogs as getAllRealBlogs,
    getBlogById as getBlogByIdReal
} from "./real";
import { 
    getAllBlogs as getAllStubBlogs,
    getBlogById as getBlogByIdStub
} from "./stub";

const useStub = import.meta.env.VITE_USE_STUB === "true";

export const getAllBlogs = useStub ? getAllStubBlogs : getAllRealBlogs;
export const getBlogById = useStub ? getBlogByIdStub : getBlogByIdReal;