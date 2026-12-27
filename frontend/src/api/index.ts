import { 
    getAllBlogs as getAllRealBlogs,
    getBlogById as getBlogByIdReal,
    signInUser as signInUserReal,
    signUpUser as signUpUserReal,
    publishBlog as publishBlogReal,
    fetchUserData as fetchUserDataReal,
    getUserBlogs as getUserBlogsReal,
    changePassword as changePasswordReal,
    deleteAccount as deleteAccountReal,
    updateEmail as updateEmailReal,
    updateUser as updateUserReal,
    updateUsername as updateUsernameReal
} from "./real";
import { 
    getAllBlogs as getAllStubBlogs,
    getBlogById as getBlogByIdStub,
    signInUser as signInUserStub,
    signUpUser as signUpUserStub,
    publishBlog as publishBlogStub,
    fetchUserData as fetchUserDataStub,
    getUserBlogs as getUserBlogsStub,
    changePassword as changePasswordStub,
    deleteAccount as deleteAccountStub,
    updateEmail as updateEmailStub,
    updateUser as updateUserStub,
    updateUsername as updateUsernameStub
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
export const deleteAccount = useStub ? deleteAccountStub : deleteAccountReal;
export const updateEmail = useStub ? updateEmailStub : updateEmailReal;
export const updateUser = useStub ? updateUserStub : updateUserReal;
export const updateUsername = useStub ? updateUsernameStub : updateUsernameReal;