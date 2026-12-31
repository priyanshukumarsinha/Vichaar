import BlogAuthor from "./BlogAuthor";
import BlogContainer from "./BlogContainer";
import BlogIntro from "./BlogIntro";
import ReactionFragement from "./ReactionFragement";
import Tags from "./Tags";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import Paragraph from "@editorjs/paragraph";
import { useEffect, useRef, useState, useCallback } from "react";

import { BlogWithContent } from "../../../api/types";
import { getBlogById } from "../../../api/index";

import DOMPurify from 'dompurify';

const BlogSection = ({ id }: { id: string }) => {
  const editorRef = useRef<EditorJS | null>(null);
  const [loading, setLoading] = useState(true);
  const [blog, setBlog] = useState<BlogWithContent | null>(null);

  const tags = ["Terms and Conditions", "Privacy", "Policy"];
  const sanitizeHTML = (badHTML: string) => {
    const clean = DOMPurify.sanitize(badHTML);
    return clean;
  }

  useEffect(() => {
    // if the first block's type is a header, slice it off
    const blocks = blog?.content?.blocks || [];

    const sanitizedBlocks = blocks.map((block)=>{
      if(!block.data.text) return block;
      return {
        ...block,
        data: {
          ...block.data,
          text: sanitizeHTML(block.data.text)
        }
      }
    })

    if (!editorRef.current && blog?.content) {
      editorRef.current = new EditorJS({
        holder: "editorjs",
        tools: {
          header: Header,
          paragraph: Paragraph,
        },
        data: {
          ...blog.content,
          blocks: sanitizedBlocks[0]?.type === "header" ? sanitizedBlocks.slice(1) : sanitizedBlocks,
        },
        readOnly: true, // ✅ Prevent editing
      });
    }

    return () => {
      try {
        if (editorRef.current) {
          editorRef.current.destroy();
          editorRef.current = null;
        }
      } catch (error) {
      }
    };
  }, [blog?.content]); // ✅ Only runs when `blogContent` changes

  const fetchBlogById = useCallback(async (id: string) => {
    try {
      const fetchedBlog = await getBlogById(id);
      setBlog(fetchedBlog);
    }
    finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBlogById(id);
  }, [fetchBlogById]);

  return (
    <BlogContainer>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <BlogIntro
          heading={blog?.title || ""}
          subHeading={blog?.subHeading || ""}
          src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
          author={blog?.authorName || ""}
          publishDate={blog?.publishDate || ""}
          readTime={blog?.readTime || 0}
          likeCount={blog?.likesCount || 0}
          isBookMarked={false}
        />
      )}
      {/* <BlogHTMLContent content = {blogContent}/>  */}
      <div
        id="editorjs"
        className={`p-0  ${loading ? "hidden" : "block"}`}
      ></div>
      {loading ? (
        <div>loading ...</div>
      ) : (
        <>
          <div className="flex gap-3">
            {tags && tags.map((tag) => <Tags key={tag} name={tag} />)}
          </div>

          <ReactionFragement
            likeCount={blog?.likesCount || 0}
            isBookMarked={false}
            className="border-none"
          />
          <BlogAuthor
            className="my-5"
            src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
            author={blog?.authorName || ""}
            publishDate={blog?.publishDate || ""}
            readTime={blog?.readTime || 0}
          />
        </>
      )}
    </BlogContainer>
  );
};

export default BlogSection;
