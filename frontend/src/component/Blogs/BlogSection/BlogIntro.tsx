import BlogAuthor from "./BlogAuthor";
import BlogHeading from "./BlogHeading";
import BlogSubHeading from "./BlogSubHeading";
import { ReactNode } from "react";

interface Blog {
  heading: string;
  subHeading: string;
  src: string;
  author: string;
  publishDate: string;
  readTime: string;
  children?: ReactNode;
}

const BlogIntro = ({
  heading,
  subHeading,
  src,
  author,
  publishDate,
  readTime,
  children,
}: Blog) => {
  return (
    <div className="py-12">
      <BlogHeading>{heading}</BlogHeading>
      <BlogSubHeading>{subHeading}</BlogSubHeading>
      <BlogAuthor
        className=""
        src={src}
        author={author}
        publishDate={publishDate}
        readTime={readTime}
      />
      {children}
    </div>
  );
};

export default BlogIntro;
