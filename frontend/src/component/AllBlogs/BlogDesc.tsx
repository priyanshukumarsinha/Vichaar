import { Link } from "react-router-dom";
import { PostSummary } from "../../handlers/postApi";
import OtherOptions from "../Blogs/BlogSection/OtherOptions";
import Reaction from "../Blogs/BlogSection/Reaction";
import AllBlogsHeading from "./AllBlogsHeading";
import AllBlogsSubHeading from "./AllBlogsSubHeading";
import AuthorIntro from "./AuthorIntro";

// One post in a list
const BlogDesc = ({ post }: { post: PostSummary }) => {
  // a draft opens in the editor
  const address = post.published ? `/blog/${post.id}` : `/edit/${post.id}`;

  return (
    <article className="w-full border-b-1 border-gray-100 py-8">
      <AuthorIntro name={post.authorName} username={post.authorUsername} />
      <Link to={address} className="flex justify-between gap-5">
        <div className="grow min-w-0 break-words">
          <AllBlogsHeading>{post.title}</AllBlogsHeading>
          <AllBlogsSubHeading>{post.subHeading}</AllBlogsSubHeading>
        </div>
        {post.image && (
          <img
            src={post.image}
            alt=""
            loading="lazy"
            className="w-[27%] h-[80px] sm:h-[110px] my-3 object-cover rounded shrink-0"
          />
        )}
      </Link>
      <div className="flex gap-4 items-center justify-between mt-4">
        <div className="flex gap-4 items-center flex-wrap">
          <p className="text-xs font-medium opacity-70">
            {post.published ? new Date(post.publishDate).toDateString() : "Draft"} · {post.readTime} min read
          </p>
          {post.published && <Reaction likeCount={post.likesCount} commentCount={post.comentCount} />}
        </div>
        {post.published && <OtherOptions postId={post.id} title={post.title} />}
      </div>
    </article>
  );
};

export default BlogDesc;
