import { Link } from "react-router-dom";
import BlogDesc from "./AllBlogs/BlogDesc";
import { Blog } from "../api/types";

interface BlogListProps {
  blogs: Blog[];
}

const BlogList = ({ blogs }: BlogListProps) => {
  return (
    <>
      {blogs.map((blog) => (
        <Link to={`/blog/${blog.id}`} key={blog.id}>
          <BlogDesc
            blog={blog}
            isBookMarked={false}
            blogImg={""}
          />
        </Link>
      ))}
    </>
  );
};

export default BlogList;
