import { useEffect, useRef, useState } from "react";
import { errorMessage, getLike, isStatus, toggleLike } from "../handlers/postApi";
import { useAuthStore } from "../store/authState";
import { useIsAuthStore } from "../store/isAuthState";

// The like count of one post, and whether this reader has liked it
const useLike = (postId: string, initialCount: number) => {
  const isAuth = useIsAuthStore((state) => state.isAuth);
  const openPopup = useAuthStore((state) => state.openPopup);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(initialCount);
  const saving = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLikesCount(initialCount);
  }, [initialCount]);

  useEffect(() => {
    if (!isAuth) return;
    let current = true;
    getLike(postId)
      .then((like) => {
        if (!current) return;
        setLiked(like.liked);
        setLikesCount(like.likesCount);
      })
      // the post is still readable, so the heart just stays empty
      .catch((error) => console.error("Error fetching like:", error));
    return () => {
      current = false;
    };
  }, [postId, isAuth]);

  const onLike = async () => {
    if (!isAuth) return openPopup(true);
    if (saving.current) return; // a second click must not undo the first

    saving.current = true;
    setError("");
    try {
      const like = await toggleLike(postId);
      setLiked(like.liked);
      setLikesCount(like.likesCount);
    } catch (error) {
      if (isStatus(error, 401)) openPopup(true);
      setError(errorMessage(error));
    } finally {
      saving.current = false;
    }
  };

  return { liked, likesCount, onLike, error };
};

export default useLike;
