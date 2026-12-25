import { useEffect, useState } from "react";
import { getAllBlogs } from "../api/index";

interface Blog {
  id: string;
  authorName: string;
  authorImg: string;
  title: string;
  isBookMarked: boolean;
  likeCount: string;
  publishDate: string;
  readTime: string;
  subHeading: string;
}

const useFetchBlogs = () => {
  const [blogData, setBlogData] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogs = await getAllBlogs();
        setBlogData(blogs);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBlogs();
  }, []);

  return { blogData, loading };
};

export default useFetchBlogs;
