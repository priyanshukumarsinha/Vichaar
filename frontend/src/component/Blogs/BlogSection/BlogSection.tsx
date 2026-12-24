import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { deletePost, errorMessage, getPost, isStatus, Post } from "../../../handlers/postApi";
import { parseContent } from "../../../handlers/postContent";
import useLike from "../../../hooks/useLike";
import useSave from "../../../hooks/useSave";
import useTitle from "../../../hooks/useTitle";
import { useIsAuthStore } from "../../../store/isAuthState";
import ErrorText from "../../ui/ErrorText";
import BlogAuthor from "./BlogAuthor";
import BlogContainer from "./BlogContainer";
import Comments from "./Comments";
import OtherOptions from "./OtherOptions";
import PostContent, { Block } from "./PostContent";
import Reaction from "./Reaction";

const BlogSection = ({ id }: { id: string }) => {
  const [blog, setBlog] = useState<Post | null>(null);
  const [error, setError] = useState("");
  const [commentCount, setCommentCount] = useState<number>();
  const { isAuth, user } = useIsAuthStore();
  const like = useLike(id, blog?.likesCount ?? 0);
  const remove = useSave();
  const navigate = useNavigate();
  useTitle(blog?.title);

  useEffect(() => {
    let current = true;
    getPost(id)
      .then((post) => current && setBlog(post))
      .catch((error) => current && setError(isStatus(error, 404) ? "This post does not exist, or is not public." : errorMessage(error)));
    return () => {
      current = false;
    };
  }, [id]);

  // the first block is the title, which is shown above
  const blocks = useMemo(() => (blog ? (parseContent(blog).blocks.slice(1) as Block[]) : []), [blog]);

  if (error) {
    return (
      <BlogContainer className="py-20 text-center">
        <h1 className="text-2xl font-serif mb-4">Nothing to show here</h1>
        <ErrorText>{error}</ErrorText>
        <Link to="/explore" className="underline font-medium inline-block mt-6">Read the latest posts</Link>
      </BlogContainer>
    );
  }
  if (!blog) return <BlogContainer className="py-20 text-center opacity-60">Loading...</BlogContainer>;

  const onDelete = () => {
    if (!window.confirm("Delete this post, with its comments and likes? This cannot be undone.")) return;
    remove.save(async () => {
      await deletePost(id);
      navigate("/me");
    });
  };

  const reactions = (
    <div className="w-full flex justify-between items-center py-2 border-y-1 border-gray-100">
      <Reaction likeCount={like.likesCount} isLiked={like.liked} onLike={like.onLike} commentCount={commentCount} />
      <OtherOptions postId={id} title={blog.title} />
    </div>
  );

  return (
    <BlogContainer className="py-10">
      <article>
        <h1 className="font-black text-3xl sm:text-[40px] leading-tight break-words">{blog.title}</h1>
        {blog.subHeading && <p className="font-medium opacity-60 text-xl mt-3 break-words">{blog.subHeading}</p>}
        <BlogAuthor post={blog} />
        {blog.published && reactions}
        <ErrorText className="py-2">{like.error}</ErrorText>

        {isAuth && blog.authorId === user.id && (
          <div className="flex gap-6 mt-4 text-sm font-medium">
            <Link to={`/edit/${id}`} className="underline">Edit post</Link>
            <button type="button" className="underline text-red-700 cursor-pointer" disabled={remove.saving} onClick={onDelete}>
              {remove.saving ? "Deleting..." : "Delete post"}
            </button>
          </div>
        )}
        <ErrorText className="py-2">{remove.error}</ErrorText>

        {blog.image && <img src={blog.image} alt="" className="w-full max-h-[460px] object-cover rounded my-8" />}
        <PostContent blocks={blocks} />
      </article>

      {blog.tags.length > 0 && (
        <ul className="flex gap-3 flex-wrap my-8" aria-label="Topics">
          {blog.tags.map((tag) => (
            <li key={tag}>
              <Link
                to={`/explore?tag=${encodeURIComponent(tag)}`}
                className="block bg-gray-100 rounded-full px-4 py-2 text-sm hover:bg-gray-200"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {blog.published && (
        <>
          {reactions}
          <Comments postId={id} onCountChange={setCommentCount} />
        </>
      )}
    </BlogContainer>
  );
};

export default BlogSection;
