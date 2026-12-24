import EditorJS, { OutputData, ToolConstructable } from "@editorjs/editorjs";
import Header from "@editorjs/header";
import ImageTool from "@editorjs/image";
import List from "@editorjs/list";
import Table from "@editorjs/table";
import Underline from "@editorjs/underline";
import { useEffect, useState } from "react";
import { errorMessage, Post } from "../../handlers/postApi";
import { PictureError, savePicture } from "../../handlers/pictures";
import { parseContent, plainText } from "../../handlers/postContent";
import { draftKey, forget, readStored, store } from "../../handlers/storage";
import { Draft, useEditorStore } from "../../store/editorState";
import ErrorText from "../ui/ErrorText";

const emptyPost: OutputData = {
  blocks: [
    { type: "header", data: { level: 1, text: "" } },
    { type: "paragraph", data: { text: "" } },
  ],
};

// The title, a short subtitle and the full text of what is in the editor
const draftOf = (data: OutputData): Draft => {
  const first = data.blocks[0];
  const paragraph = data.blocks.find((block) => block.type === "paragraph");
  const words = plainText(paragraph?.data.text ?? "").split(/\s+/).filter(Boolean);
  return {
    title: first?.type === "header" ? plainText(first.data.text).trim() : "",
    // a short first paragraph would only be repeated
    subHeading: words.length > 15 ? words.slice(0, 15).join(" ") + " ..." : "",
    content: JSON.stringify(data),
  };
};

const Editor = ({ post }: { post?: Post }) => {
  const [round, setRound] = useState(0); // a new round opens a fresh editor
  const [restored, setRestored] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { setReadDraft, setEditing } = useEditorStore.getState();
    const key = draftKey(post);
    const unsaved = readStored<OutputData>(key);
    const saved = post ? parseContent(post) : emptyPost;
    let open = true;
    let timer = 0;
    setRestored(!!unsaved);
    setEditing(post ?? null);

    const pictureTool = async (file: File) => {
      setError("");
      try {
        return { success: 1, file: { url: await savePicture(file) } };
      } catch (error) {
        setError(error instanceof PictureError ? error.message : errorMessage(error));
        return { success: 0, file: { url: "" } };
      }
    };

    const editor = new EditorJS({
      holder: "editorjs",
      placeholder: "Tell your story here ...",
      minHeight: 200,
      tools: {
        header: {
          class: Header as unknown as ToolConstructable,
          inlineToolbar: true,
          config: { placeholder: "Title", levels: [1, 2, 3, 4], defaultLevel: 2 },
        },
        list: { class: List as unknown as ToolConstructable, inlineToolbar: true },
        table: { class: Table as unknown as ToolConstructable, inlineToolbar: true },
        image: {
          class: ImageTool as unknown as ToolConstructable,
          config: {
            features: { border: false, stretch: false, background: false },
            captionPlaceholder: "Describe the picture",
            uploader: {
              uploadByFile: pictureTool,
              uploadByUrl: async (url: string) => ({ success: 1, file: { url } }),
            },
          },
        },
        underline: Underline,
      },
      data: unsaved ?? saved,
      // keep what is typed, a moment after each change
      onChange: () => {
        clearTimeout(timer);
        timer = window.setTimeout(keep, 800);
      },
      onReady: () => {
        if (open) setReadDraft(async () => draftOf(await editor.save()));
      },
    });

    const keep = async () => {
      const data = await editor.save();
      if (!open) return; // published or closed meanwhile
      if (data.blocks.length === 0) return forget(key);
      if (!store(key, data)) setError("This browser is not keeping your text. Use “Save as draft” before you leave.");
    };

    return () => {
      open = false;
      clearTimeout(timer);
      setReadDraft(null);
      setEditing(null);
      editor.isReady.then(() => editor.destroy()).catch(() => {});
    };
  }, [post, round]);

  return (
    <>
      <div className="w-full max-w-[720px] mx-auto px-5 pt-5 text-sm">
        {restored && (
          <p className="bg-gray-100 rounded px-4 py-3 flex flex-wrap gap-x-4 gap-y-1 justify-between">
            <span>You are seeing changes you have not saved yet.</span>
            <button
              type="button"
              className="underline font-medium cursor-pointer"
              onClick={() => {
                if (!window.confirm("Remove the unsaved changes?")) return;
                forget(draftKey(post));
                setRound(round + 1);
              }}
            >
              {post ? "Go back to the saved version" : "Start again"}
            </button>
          </p>
        )}
        <ErrorText className="mt-3">{error}</ErrorText>
      </div>
      {/* Editor.js owns everything inside, so each round gets its own element */}
      <div key={round} id="editorjs" className="post-text p-5"></div>
    </>
  );
};

export default Editor;
