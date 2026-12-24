import { useAuthStore } from "../store/authState";
import BlogNavbar from "./Blogs/Navbar/BlogNavbar";
import NavButton from "./ui/NavButton";

// Shown when a page needs an account
const SignInFirst = () => {
  const openPopup = useAuthStore((state) => state.openPopup);
  return (
    <>
      <BlogNavbar />
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-6 px-5 text-center">
        <h1 className="text-2xl font-serif">Sign in to open this page</h1>
        <NavButton onClick={() => openPopup(true)}>Sign in</NavButton>
      </div>
    </>
  );
};

export default SignInFirst;
