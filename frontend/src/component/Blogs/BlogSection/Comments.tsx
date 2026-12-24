import { FormEvent, useEffect, useState } from "react";
import {
  addComment,
  Comment,
  deleteComment,
  errorMessage,
  getComments,
  isStatus,
} from "../../../handlers/postApi";
import { useAuthStore } from "../../../store/authState";
import { useIsAuthStore } from "../../../store/isAuthState";
import BlogNavButton from "../Navbar/BlogNavButton";

interface CommentsProps {
  postId: string;
  onCountChange: (count: number) => void;
}

const Comments = ({ postId, onCountChange }: CommentsProps) => {
  const { isAuth, user } = useIsAuthStore();
  const openPopup = useAuthStore((state) => state.openPopup);
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setComments(null);
    getComments(postId)
      .then((found) => current && setComments(found))
      .catch((error) => current && setError(errorMessage(error)));
    return () => {
      current = false;
    };
  }, [postId]);

  useEffect(() => {
    if (comments) onCountChange(comments.length);
  }, [comments, onCountChange]);

  // Runs one change at a time and shows the reason if it fails
  const change = async (action: () => Promise<void>) => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await action();
    } catch (error) {
      if (isStatus(error, 401)) openPopup(true);
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    change(async () => {
      const comment = await addComment(postId, text);
      setComments((old) => [comment, ...(old ?? [])]);
      setText("");
    });
  };

  const remove = (id: string) =>
    change(async () => {
      await deleteComment(postId, id);
      setComments((old) => (old ?? []).filter((comment) => comment.id !== id));
    });

  return (
    <section className="py-10" aria-label="Comments">
      <h2 className="font-bold text-xl mb-5">Comments</h2>

      {isAuth ? (
        <form onSubmit={submit} className="mb-8">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            rows={3}
            aria-label="Your comment"
            placeholder="Write a comment ..."
            className="w-full border border-gray-200 rounded p-3 text-sm outline-none focus:border-gray-400"
          />
          <BlogNavButton
            className="bg-green-700 text-white text-xs mt-2"
            disabled={saving || !text.trim()}
          >
            Comment
          </BlogNavButton>
        </form>
      ) : (
        <BlogNavButton
          className="bg-gray-100 mb-8"
          onClick={() => openPopup(true)}
        >
          Sign in to comment
        </BlogNavButton>
      )}

      {error && (
        <p role="alert" className="text-red-500 text-sm font-medium mb-5">
          {error}
        </p>
      )}

      {!comments && !error && <p className="text-sm opacity-60">Loading comments...</p>}
      {comments?.length === 0 && (
        <p className="text-sm opacity-60">No comments yet.</p>
      )}
      <ul>
        {comments?.map((comment) => (
          <li key={comment.id} className="border-b-1 border-gray-100 py-4">
            <div className="flex justify-between text-sm">
              <p>
                <span className="font-medium">{comment.authorName}</span>
                <span className="opacity-50">
                  {" · "}
                  {new Date(comment.publishDate).toDateString()}
                </span>
              </p>
              {isAuth && comment.authorId === user.id && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => remove(comment.id)}
                  className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
                >
                  Delete
                </button>
              )}
            </div>
            <p className="text-sm mt-2 whitespace-pre-wrap break-words">
              {comment.content}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Comments;
