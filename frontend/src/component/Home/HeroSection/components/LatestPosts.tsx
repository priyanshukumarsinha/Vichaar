import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPosts, PostSummary } from "../../../../handlers/postApi";

// Three recent posts. The page is complete without them, so a failure shows nothing.
const LatestPosts = () => {
  const [posts, setPosts] = useState<PostSummary[]>([]);

  useEffect(() => {
    getPosts(1)
      .then(({ blogs }) => setPosts(blogs.slice(0, 3)))
      .catch((error) => console.error("Error fetching posts:", error));
  }, []);

  if (posts.length === 0) return null;

  return (
    <div className="w-full lg:max-w-[380px] lg:border-l lg:pl-10 border-gray-200">
      <h2 className="text-sm font-medium opacity-70">Latest posts</h2>
      <ul>
        {posts.map((post) => (
          <li key={post.id} className="py-5 border-b border-gray-100 last:border-0">
            <Link to={`/blog/${post.id}`} className="font-serif text-xl leading-snug hover:underline break-words">
              {post.title}
            </Link>
            <p className="text-xs opacity-70 mt-2">
              {post.authorName} · {post.readTime} min read
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LatestPosts;
