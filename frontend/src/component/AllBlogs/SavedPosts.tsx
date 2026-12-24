import { getDrafts, getSavedPosts } from "../../handlers/postApi";
import useTitle from "../../hooks/useTitle";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogContainer from "../Blogs/BlogSection/BlogContainer";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import Footer from "../Home/Footer/Footer";
import SignInFirst from "../SignInFirst";
import PostList from "./PostList";

const lists = {
  saved: {
    title: "Saved posts",
    getPage: getSavedPosts,
    empty: "Nothing saved yet. Use the bookmark on a post to keep it here.",
  },
  drafts: {
    title: "Drafts",
    getPage: getDrafts,
    empty: "No drafts. When you write, choose “Save as draft” to finish later.",
  },
};

// The lists that only their owner can see
const SavedPosts = ({ list }: { list: keyof typeof lists }) => {
  const { title, getPage, empty } = lists[list];
  const isAuth = useIsAuthStore((state) => state.isAuth);
  useTitle(title);
  if (!isAuth) return <SignInFirst />;

  return (
    <div className="w-full flex items-center flex-col">
      <BlogNavbar />
      <BlogContainer className="pt-10">
        <h1 className="text-3xl font-bold">{title}</h1>
        <PostList getPage={getPage} empty={empty} />
      </BlogContainer>
      <Footer />
    </div>
  );
};

export default SavedPosts;
