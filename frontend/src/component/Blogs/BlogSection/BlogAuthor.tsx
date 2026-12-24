import { Post } from "../../../handlers/postApi";
import AuthorIntro from "../../AllBlogs/AuthorIntro";

const BlogAuthor = ({ post }: { post: Post }) => (
  <div className="pt-6 pb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
    <AuthorIntro name={post.authorName} username={post.authorUsername} />
    <p className="text-gray-500 text-sm">
      {post.published ? new Date(post.publishDate).toDateString() : "Draft"} · {post.readTime} min read
    </p>
  </div>
);

export default BlogAuthor;
