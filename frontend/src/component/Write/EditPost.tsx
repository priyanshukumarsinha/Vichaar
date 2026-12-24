import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { errorMessage, getPost, isStatus, Post } from "../../handlers/postApi";
import { useIsAuthStore } from "../../store/isAuthState";
import NotFound from "../NotFound";
import SignInFirst from "../SignInFirst";
import Write from "./Write";

// Opens one of your posts or drafts in the editor
const EditPost = () => {
  const { id = "" } = useParams<{ id: string }>();
  const { isAuth, user } = useIsAuthStore();
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuth) return;
    let current = true;
    setPost(null);
    setError("");
    getPost(id)
      .then((found) => current && setPost(found))
      .catch(
        (error) =>
          current &&
          setError(isStatus(error, 404) ? "Post not found" : errorMessage(error))
      );
    return () => {
      current = false;
    };
  }, [id, isAuth]);

  if (!isAuth) return <SignInFirst />;
  if (error) return <NotFound title="Cannot open this post" message={error} />;
  if (!post) return <p className="p-10 text-center">Loading...</p>;
  // The server checks this too. This only avoids showing a useless editor.
  if (post.authorId !== user.id)
    return <NotFound title="Cannot open this post" message="You can edit only your own posts." />;

  return <Write key={post.id} post={post} />;
};

export default EditPost;
