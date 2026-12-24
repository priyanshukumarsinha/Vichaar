import { Link } from "react-router-dom";
import { errorMessage, getPost, isStatus, Post } from "../../../handlers/postApi";
import { parseContent } from "../../../handlers/postContent";
import useLike from "../../../hooks/useLike";
import { useIsAuthStore } from "../../../store/isAuthState";
import NotFound from "../../NotFound";
import BlogAuthor from "./BlogAuthor";
import BlogContainer from "./BlogContainer";
import BlogIntro from "./BlogIntro";
import Comments from "./Comments";
import ReactionFragement from "./ReactionFragement";
import Tags from "./Tags";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import Paragraph from "@editorjs/paragraph";
import { useEffect, useRef, useState, useCallback } from "react";

const BlogSection = ({ id }: { id: string }) => {
  const editorRef = useRef<EditorJS | null>(null);
  const [loading, setLoading] = useState(true);
  const [blog, setBlog] = useState<Post | null>(null);
  const [error, setError] = useState("");
  const [commentCount, setCommentCount] = useState<number>();
  const { isAuth, user } = useIsAuthStore();
  const like = useLike(id, blog?.likesCount ?? 0);
  const [blogContent, setBlogContent] = useState<any>(null);

  const tags = ["Terms and Conditions", "Privacy", "Policy"];

  useEffect(() => {
    if (!editorRef.current && blogContent) {
      editorRef.current = new EditorJS({
        holder: "editorjs",
        tools: {
          header: Header,
          paragraph: Paragraph,
        },
        data: blogContent, // ✅ Load content from backend
        readOnly: true, // ✅ Prevent editing
      });
    }

    return () => {
      try {
        if (editorRef.current) {
          editorRef.current.destroy();
          editorRef.current = null;
        }
      } catch (error) {
        console.error("Error destroying EditorJS:", error);
      }
    };
  }, [blogContent]); // ✅ Only runs when `blogContent` changes

  const getBlogById = useCallback(async () => {
    try {
      setError("");
      const blogData = await getPost(id);

      setBlog(blogData);
      const content = parseContent(blogData);
      setBlogContent({ ...content, blocks: content.blocks.slice(1) });
    } catch (error) {
      console.error("Error fetching blog:", error);
      setError(isStatus(error, 404) ? "Post not found" : errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    getBlogById();
  }, [getBlogById]);

  if (error) return <NotFound message={error} />;

  const reactions = {
    likeCount: like.likesCount,
    isLiked: like.liked,
    onLike: like.onLike,
    commentCount,
    isBookMarked: false,
  };

  return (
    <BlogContainer>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <BlogIntro
          heading={blog?.title || ""}
          subHeading={blog?.subHeading || ""}
          src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
          author={blog?.authorName || ""}
          publishDate={blog?.publishDate || ""}
          readTime={blog?.readTime || ""}
        >
          <ReactionFragement {...reactions} />
          {like.error && (
            <p role="alert" className="text-red-500 text-sm font-medium py-2">
              {like.error}
            </p>
          )}
          {isAuth && blog?.authorId === user.id && (
            <Link
              to={`/edit/${id}`}
              className="inline-block mt-4 text-sm font-medium underline"
            >
              Edit post
            </Link>
          )}
        </BlogIntro>
      )}
      {/* <BlogHTMLContent content = {blogContent}/>  */}
      <div
        id="editorjs"
        className={`p-0  ${loading ? "hidden" : "block"}`}
      ></div>
      {loading ? (
        <div>loading ...</div>
      ) : (
        <>
          <div className="flex gap-3">
            {tags && tags.map((tag) => <Tags key={tag} name={tag} />)}
          </div>

          <ReactionFragement {...reactions} className="border-none" />
          <BlogAuthor
            className="my-5"
            src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
            author={blog?.authorName || ""}
            publishDate={blog?.publishDate || ""}
            readTime={blog?.readTime || ""}
          />
          <Comments postId={id} onCountChange={setCommentCount} />
        </>
      )}
    </BlogContainer>
  );
};

export default BlogSection;
