import { getAllBlogs as getAllRealBlogs} from "./real";
import { getAllBlogs as getAllStubBlogs} from "./stub";

const useStub = import.meta.env.VITE_USE_STUB === "true";

export const getAllBlogs = useStub ? getAllStubBlogs : getAllRealBlogs;
