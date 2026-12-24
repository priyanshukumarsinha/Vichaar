import { OutputData } from "@editorjs/editorjs";
import DOMPurify from "dompurify";

// The editor puts block text on the page as HTML. Anyone can send a post to the
// API, so keep only simple formatting and drop anything that could run code.
const clean = (value: unknown): unknown => {
  if (typeof value === "string") {
    if (!value.includes("<")) return value; // no tags, nothing to clean
    return DOMPurify.sanitize(value, {
      ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "mark", "code", "a", "br"],
      ALLOWED_ATTR: ["href", "class"],
    });
  }
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [key, clean(inner)])
    );
  }
  return value;
};

// Turns the saved text of a post into blocks for the editor.
// The first block is always the title.
export const parseContent = (post: { title: string; content: string }): OutputData => {
  const title = { type: "header", data: { level: 1, text: escape(post.title) } };
  try {
    const content = JSON.parse(post.content);
    const [first, ...rest] = content.blocks;
    // readers see the saved title in place of the first block
    const blocks = first?.type === "header" ? rest : content.blocks;
    return { ...content, blocks: [title, ...blocks.map(clean)] };
  } catch {
    // written outside the editor, so show it as plain text
    return {
      blocks: [title, { type: "paragraph", data: { text: escape(post.content) } }],
    };
  }
};

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Block text is HTML, but titles and subtitles are shown as plain text
export const plainText = (html: string) =>
  new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
