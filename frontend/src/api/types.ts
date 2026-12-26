export interface Blog {
  id: string;
  title: string;
  subHeading: string;
  content: string;
  published: boolean;
  authorId: string;
  authorName: string;
  publishDate: string;
  readTime: number;
  likesCount: number;
  comentCount: number;
  image: string | null;
}

export type BlogDescProps = {
  blog: Pick<Blog, "id" | "authorName" | "image" | "title" | "subHeading" | "publishDate" | "readTime" | "likesCount">;
  isBookMarked?: boolean;
  blogImg?: string;
}

import type {OutputData} from "@editorjs/editorjs";

export type BlogWithContent = Omit<Blog, "content"> & { content : OutputData };