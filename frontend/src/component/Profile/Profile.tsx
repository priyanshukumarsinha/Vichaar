import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import BlogNavbar from "../Blogs/Navbar/BlogNavbar";
import BlogDesc from "../AllBlogs/BlogDesc";
import ProfileSidebar from "./ProfileSidebar";
import ProfileSettings from "./ProfileSettings";
import ProfileTabs from "./ProfileTabs";
import EmailModal from "./EmailModel";
import UsernameModal from "./UsernameModal";
import DeleteAccountModal from "./DeleteAccountModal";
import ProfileModal from "./ProfileModal";
import ChangePasswordModal from "./ChangePasswordModal";
import { useIsAuthStore } from "../../store/isAuthState";
import { useRef } from "react";
import NotFound from "../NotFound";
import { Blog } from "../../api/types";
import { fetchUserData, getUserBlogs } from "../../api/index";


const Profile = () => {
  const location = useLocation();
  const userStore = useIsAuthStore((state) => state.user);
  const [user, setUser] = useState(userStore);
  const [blogData, setBlogData] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  const isSelf = location.pathname === "/me" || location.pathname === "/u/";
  const currentUserId = user?.id || "";
  const [isAdmin, setIsAdmin] = useState(isSelf);

  const [isShowHome, setIsShowHome] = useState(true);

  const [showEmail, setShowEmail] = useState(false);
  const [showUsername, setShowUsername] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showProfileChange, setShowProfileChange] = useState(false);
  const [deleteAccount, setDeleteAccount] = useState(false);

  interface ErrorType{
    type: "post_error" | "profile_error",
    message: string
  }

  const [error, setError] = useState<ErrorType|null>(null);

  const isAdminSet = useRef(false); // Prevents multiple updates

  useEffect(() => {
    setUser(userStore);
  }, [showEmail, showUsername, showChangePassword, showProfileChange]);

  const getUserIdFromPath = () => {
    const pathSegments = location.pathname.split("/");
    return pathSegments[2] || "me";
  };

  useEffect(() => {
    setError(null);
    const getUserData = async (username: string) => {
      try {
        const fetchedUser = await fetchUserData(username);
        if (fetchedUser) {
          setUser(fetchedUser);

          // Set isAdmin only once
          if (!isAdminSet.current) {
            setIsAdmin(fetchedUser.id === currentUserId);
            isAdminSet.current = true; // Lock further updates
          }
        } else {
          setError({
            type: "profile_error",
            message: "User Not Found",
          });
        }
      } catch (error) {
        setError({
          type: "profile_error",
          message: "User Not Found",
        });
      } finally {
        setLoading(false);
      }
    };

    if (!isSelf) {
      const username = getUserIdFromPath();
      getUserData(username);
    } else {
      setLoading(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    setError(null);
    const fetchBlogs = async () => {
      if (user?.username) {
        setLoading(true);
        try {
          const blogs = await getUserBlogs(user.username);
          setBlogData(blogs);
        } catch (error) {
          setError({
            type: "post_error",
            message: "Unable to Fetch Blogs"
          });
        } finally {
          setLoading(false);
        }
      }
    };

    fetchBlogs();
  }, [user?.username]);

  if (error?.type == 'profile_error') {
    return <NotFound message={error.message} />;
  }

  return (
    <div className="min-h-screen">
      <BlogNavbar />
      {loading ? (
        <div className="flex justify-center items-center h-96">
          <p>Loading...</p>
        </div>
      ) : (
        <div className="flex">
          <div className="w-full lg:w-[65%] h-screen px-5 sm:px-10 md:px-20 lg:px-25 xl:px-40">
            <p className="text-4xl font-bold my-12">{user?.name}</p>

            {isAdmin && (
              <ProfileTabs
                isShowHome={isShowHome}
                setIsShowHome={setIsShowHome}
              />
            )}

            {isShowHome ? (
              <div>
                {blogData.length > 0 ? (
                  blogData.map((blog) => (
                    <Link to={`/blog/${blog.id}`} key={blog.id}>
                      <BlogDesc
                        blog = {blog}
                        isBookMarked={false}
                      />
                    </Link>
                  ))
                ) : (
                  <div className="h-[60vh] my-5 flex flex-col justify-center items-center bg-gray-100">
                    {
                      error ? 
                       <p> {error.message} </p>
                       :
                       <>
                        <img
                          src="/no-posts.svg"
                          alt="An owl waiting on an empty book. No Blogs Found"
                          className="w-full"
                        />
                        <p>
                          No Blogs Found
                        </p>
                      </>
                    }
                  </div>
                )}
              </div>
            ) : (
              <ProfileSettings
                email={user?.email || ""}
                username={user?.username || ""}
                name={user?.name || ""}
                onEmailClick={() => setShowEmail(true)}
                onUsernameClick={() => setShowUsername(true)}
                onProfileChangeClick={() => setShowProfileChange(true)}
                onDeleteAccountClick={() => setDeleteAccount(true)}
                onChangePasswordClick={() => setShowChangePassword(true)}
              />
            )}

            {showEmail && <EmailModal fn={setShowEmail} />}
            {showUsername && <UsernameModal fn={setShowUsername} />}
            {deleteAccount && <DeleteAccountModal fn={setDeleteAccount} />}
            {showProfileChange && <ProfileModal fn={setShowProfileChange} />}
            {showChangePassword && (
              <ChangePasswordModal fn={setShowChangePassword} />
            )}
          </div>

          <ProfileSidebar
            isAdmin={isAdmin}
            fn={setIsShowHome}
            findingUser={user || null}
          />
        </div>
      )}
    </div>
  );
};

export default Profile;
