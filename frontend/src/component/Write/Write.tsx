import { useNavigate } from "react-router-dom";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import Editor from "./Editor";
import { useEffect } from "react";
import { Post } from "../../handlers/postApi";

// Writes a new post, or edits the one it is given
const Write = ({ post }: { post?: Post }) => {
  const isAuthenticated = useIsAuthStore((state) => state.isAuth);

  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, []);

  return (
    <div className="" >
      {isAuthenticated ? (
        <div>
          <BlogNavbar />
          <Editor post={post} />
        </div>
      ) : null}
    </div>
  );
};

export default Write;
