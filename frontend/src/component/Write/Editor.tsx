import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import Table from "@editorjs/table";
import ImageTool from "@editorjs/image";
import List from "@editorjs/list";
import Underline from "@editorjs/underline";
import { useEffect, useRef } from "react";
import { useEditorStore } from "../../store/editorState";

const DEFAULT_DATA = [
  {
    type: "header",
    data: { level: 1, text: "" },
  },
  {
    type: "paragraph",
    data: { text: "Tell your story here ..." }, // Placeholder text
  },
];

const Editor = () => {
  const editor = useRef<EditorJS | null>(null);
  const autosaverRef = useRef<number | null>(null);

  const setSaveDraft = useEditorStore((s)=>s.setSaveDraft);

  const savedBlogData = () => {
    try {
      const data = localStorage.getItem("blog") || "";
      const parsedData = JSON.parse(data);
      if (parsedData.length === 0) return DEFAULT_DATA;
      return parsedData;
    }
    catch {
      return DEFAULT_DATA;
    }
  }

  const save = async () => {
    if (editor.current) {
      const data = await editor.current.save();
      localStorage.setItem("blog", JSON.stringify(data.blocks));
    }
  }

  useEffect(() => {
    if (editor.current) return;

    editor.current = new EditorJS({
      holder: "editorjs",
      tools: {
        header: {
          class: Header as any,
          inlineToolbar: true, // ✅ Ensure inline toolbar is enabled globally
          config: {
            placeholder: "Title",
            levels: [1, 2, 3, 4],
            defaultLevel: 1,
          },
        },
        paragraph: {
          config: {
            placeholder: "",
          },
        },

        list: List as any,
        table: Table as any,
        image: {
          class: ImageTool,
          inlineToolbar: ["bold", "italic", "link"],
          config: {
            endpoints: {
              byFile: "http://localhost:8008/uploadFile",
              byUrl: "http://localhost:8008/fetchUrl",
            },
          },
        },
        underline: Underline, // ✅ Add Underline tool
      },
      data: {
        blocks: savedBlogData(),
      },
      onReady: () => {
        setTimeout(() => {
          const firstParagraph = document.querySelector(
            ".ce-paragraph"
          ) as HTMLElement;
          if (firstParagraph && !firstParagraph.dataset.init) {
            firstParagraph.id = "first-paragraph";
            firstParagraph.dataset.init = "true"; // Prevent multiple event bindings

            firstParagraph.addEventListener("click", () => {
              if (firstParagraph.innerText === "Tell your story here ...") {
                firstParagraph.innerText = "";
              }
              firstParagraph.id = "";
            });
          }
        }, 100); // Short delay to ensure rendering

        setSaveDraft(save);
        startAutoSave();
      },
    });

    return () => {
      stopAutoSave();
      editor.current?.destroy();
      editor.current = null;
    };
  }, []);



  const startAutoSave = () => {
    if (autosaverRef.current) return; // Prevent duplicate intervals

    autosaverRef.current = window.setInterval(async () => {
      try {
        await save();
      } catch (error) {
        console.error("Blog did not save!")
      }
    }, 3000); // Save every 3 seconds (1 second may be too frequent)
  };

  // ✅ Function to stop auto-saving
  const stopAutoSave = () => {
    if (autosaverRef.current) {
      clearInterval(autosaverRef.current);
      autosaverRef.current = null;
    }
  };

  return <div id="editorjs" className="font-source-serif p-5"></div>;
};

export default Editor;
