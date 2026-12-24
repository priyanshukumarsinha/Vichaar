import { PostPage } from "../../handlers/postApi";
import usePosts from "../../hooks/usePosts";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import ErrorText from "../ui/ErrorText";
import BlogDesc from "./BlogDesc";

// Shows posts page by page. See usePosts for the rule about "getPage".
const PostList = ({ getPage, empty }: { getPage: (page: number) => Promise<PostPage>; empty: string }) => {
  const { posts, hasMore, loading, error, loadMore } = usePosts(getPage);

  return (
    <div aria-busy={loading}>
      {posts.map((post) => (
        <BlogDesc key={post.id} post={post} />
      ))}
      <div className="py-10 flex flex-col items-center gap-4">
        {loading && <p className="text-sm opacity-60">Loading posts...</p>}
        {!loading && !error && posts.length === 0 && <p className="opacity-70 text-center">{empty}</p>}
        <ErrorText>{error}</ErrorText>
        {!loading && (error || hasMore) && (
          <BlogNavButton className="bg-gray-100" onClick={loadMore}>
            {error ? "Try again" : "Show more posts"}
          </BlogNavButton>
        )}
      </div>
    </div>
  );
};

export default PostList;
