import { useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPosts } from "../../handlers/postApi";
import useTitle from "../../hooks/useTitle";
import BlogContainer from "../Blogs/BlogSection/BlogContainer";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import SearchInput from "../Blogs/SearchInput/SearchInput";
import Footer from "../Home/Footer/Footer";
import PostList from "./PostList";

// The feed. "?q=" searches it and "?tag=" shows one topic.
const AllBlogs = () => {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const tag = params.get("tag") ?? "";
  const getPage = useCallback(
    (page: number) => getPosts(page, { q: q || undefined, tag: tag || undefined }),
    [q, tag]
  );
  const heading = q ? `Results for “${q}”` : tag ? `Topic: ${tag}` : "";
  useTitle(heading || "Latest posts");

  return (
    <div className="w-full flex items-center flex-col">
      <BlogNavbar />
      <BlogContainer className="pt-5">
        <SearchInput className="flex md:hidden" />
        <h1 className={heading ? "font-bold text-xl mt-5 break-words" : "sr-only"}>{heading || "Latest posts"}</h1>
        {heading && (
          <Link to="/explore" className="text-sm underline opacity-70">
            Show all posts
          </Link>
        )}
        <PostList
          getPage={getPage}
          empty={heading ? "No posts match this. Try a different or shorter word." : "No posts yet. Yours could be the first."}
        />
      </BlogContainer>
      <Footer />
    </div>
  );
};

export default AllBlogs;
