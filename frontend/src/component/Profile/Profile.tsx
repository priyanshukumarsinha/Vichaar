import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { errorMessage, getUserPosts, isStatus } from "../../handlers/postApi";
import { getUser } from "../../handlers/userApi";
import useTitle from "../../hooks/useTitle";
import { useIsAuthStore, User } from "../../store/isAuthState";
import PostList from "../AllBlogs/PostList";
import BlogContainer from "../Blogs/BlogSection/BlogContainer";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import Footer from "../Home/Footer/Footer";
import NotFound from "../NotFound";
import SignInFirst from "../SignInFirst";
import ProfileImage from "../ui/ProfileImage";
import ProfileSettings from "./ProfileSettings";

// Someone's public page, or your own page and settings
const Profile = ({ settings }: { settings?: boolean }) => {
  const { username: wanted } = useParams<{ username?: string }>();
  const { isAuth, user: me } = useIsAuthStore();
  const isMe = isAuth && (!wanted || wanted === me.username);
  const [other, setOther] = useState<User | null>(null);
  const [error, setError] = useState("");
  const user = isMe ? me : other;
  useTitle(settings ? "Settings" : user?.name);

  useEffect(() => {
    if (isMe || !wanted) return;
    let current = true;
    setOther(null);
    setError("");
    getUser(wanted)
      .then((found) => current && setOther(found))
      .catch((error) => current && setError(isStatus(error, 404) ? "There is nobody with this username." : errorMessage(error)));
    return () => {
      current = false;
    };
  }, [wanted, isMe]);

  const username = user?.username ?? "";
  const getPage = useCallback((page: number) => getUserPosts(username, page), [username]);

  if (!wanted && !isAuth) return <SignInFirst />;
  if (error) return <NotFound title="Profile not found" message={error} />;

  const tab = (label: string, path: string, active: boolean) => (
    <Link to={path} aria-current={active ? "page" : undefined} className={`pb-3 ${active ? "border-b-1 border-black" : "opacity-70"}`}>
      {label}
    </Link>
  );

  return (
    <div className="flex flex-col items-center">
      <BlogNavbar />
      <BlogContainer className="pt-10">
        {!user ? (
          <p className="text-center py-20 opacity-60">Loading...</p>
        ) : (
          <>
            <div className="flex gap-5 items-center">
              <ProfileImage name={user.name || user.username} className="w-16 h-16 text-3xl" />
              <div className="min-w-0">
                <h1 className="text-3xl font-bold break-words">{user.name || user.username}</h1>
                <p className="text-sm opacity-60">
                  @{user.username}
                  {user.pronouns && ` · ${user.pronouns}`}
                </p>
              </div>
            </div>
            {user.bio && <p className="mt-5 whitespace-pre-wrap break-words">{user.bio}</p>}
            {isMe && (
              <nav className="flex gap-8 border-b border-gray-200 mt-8" aria-label="Your account">
                {tab("Posts", "/me", !settings)}
                {tab("Drafts", "/drafts", false)}
                {tab("Settings", "/settings", !!settings)}
              </nav>
            )}
            {settings ? (
              <ProfileSettings />
            ) : (
              <PostList getPage={getPage} empty={isMe ? "You have not published anything yet." : "No posts yet."} />
            )}
          </>
        )}
      </BlogContainer>
      <Footer />
    </div>
  );
};

export default Profile;
