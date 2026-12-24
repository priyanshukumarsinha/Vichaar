import { Link } from "react-router-dom";
import useTitle from "../hooks/useTitle";
import BlogNavbar from "./Blogs/Navbar/BlogNavbar";

const NotFound = ({ title = "Page not found", message = "The page you are looking for is not here." }: {
  title?: string;
  message?: string;
}) => {
  useTitle(title);
  return (
    <>
      <BlogNavbar />
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-5 px-5 text-center">
        <h1 className="text-3xl font-serif">{title}</h1>
        <p className="opacity-70">{message}</p>
        <Link to="/explore" className="underline font-medium">
          Read the latest posts
        </Link>
      </div>
    </>
  );
};

export default NotFound;
