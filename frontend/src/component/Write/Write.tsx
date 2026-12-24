import { Post } from "../../handlers/postApi";
import useTitle from "../../hooks/useTitle";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import SignInFirst from "../SignInFirst";
import Editor from "./Editor";

// Writes a new post, or edits the one it is given
const Write = ({ post }: { post?: Post }) => {
  const isAuthenticated = useIsAuthStore((state) => state.isAuth);
  useTitle(post ? `Edit: ${post.title}` : "Write");

  if (!isAuthenticated) return <SignInFirst />;

  return (
    <>
      <BlogNavbar />
      <Editor post={post} />
    </>
  );
};

export default Write;
