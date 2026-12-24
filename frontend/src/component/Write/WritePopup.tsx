import { ChangeEvent, KeyboardEvent, useState } from "react";
import { RxCross1 } from "react-icons/rx";
import { useNavigate } from "react-router-dom";
import { savePicture } from "../../handlers/pictures";
import { createPost, updatePost } from "../../handlers/postApi";
import { draftKey, forget } from "../../handlers/storage";
import useSave from "../../hooks/useSave";
import { Draft, useEditorStore } from "../../store/editorState";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import PopupDiv from "../Popup/components/PopupDiv";
import ErrorText from "../ui/ErrorText";

const MAX_TAGS = 5;

// The last step before a post is saved: cover, title, subtitle and topics
const WritePopup = ({ draft, onClose }: { draft: Draft; onClose: () => void }) => {
  const user = useIsAuthStore((state) => state.user);
  const editing = useEditorStore((state) => state.editing);
  const [heading, setHeading] = useState(draft.title || editing?.title || "");
  const [subHeading, setSubHeading] = useState(editing ? editing.subHeading : draft.subHeading);
  const [image, setImage] = useState(editing?.image ?? "");
  const [tags, setTags] = useState<string[]>(editing?.tags ?? []);
  const [tag, setTag] = useState("");
  const { saving, error, save } = useSave();
  const navigate = useNavigate();

  // also counts a topic that was typed but not added with Enter
  const withTyped = () => {
    const typed = tag.split(",").map((name) => name.trim().replace(/^#+/, "").toLowerCase()).filter(Boolean);
    return [...new Set([...tags, ...typed])].slice(0, MAX_TAGS);
  };

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      setTags(withTyped());
      setTag("");
    }
  };

  const onCover = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so the same file can be chosen again
    if (file) save(async () => setImage(await savePicture(file)));
  };

  // if this fails, the popup and the text stay, so nothing written is lost
  const submit = (published: boolean) =>
    save(async () => {
      const input = { title: heading, subHeading, content: draft.content, published, image, tags: withTyped() };
      const post = editing ? await updatePost(editing.id, input) : await createPost(input);
      forget(draftKey(editing));
      onClose();
      navigate(published ? `/blog/${post.id}` : "/drafts");
    });

  const isPublic = editing?.published;

  return (
    <PopupDiv label="Save your post" onClose={onClose} wide>
      <div className="w-full max-w-[900px] grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div>
          <h2 className="font-bold">How it will look in lists</h2>
          {image ? (
            <img src={image} alt="Cover" className="w-full h-[200px] object-cover rounded my-3" />
          ) : (
            <p className="px-10 py-16 my-3 bg-gray-50 text-xs leading-5 text-center opacity-70">
              A cover picture makes your post more inviting. It is optional.
            </p>
          )}
          <div className="flex gap-5 text-sm">
            <label className="underline cursor-pointer focus-within:outline-2">
              {image ? "Change picture" : "Add a picture"}
              <input type="file" accept="image/*" className="sr-only" disabled={saving} onChange={onCover} />
            </label>
            {image && (
              <button type="button" className="underline cursor-pointer" onClick={() => setImage("")}>
                Remove picture
              </button>
            )}
          </div>
          <input
            type="text"
            aria-label="Title"
            placeholder="Title"
            maxLength={255}
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            className="border-b-1 border-gray-300 py-2 mt-6 w-full font-bold outline-none focus:border-black"
          />
          <input
            type="text"
            aria-label="Subtitle"
            placeholder="Subtitle"
            maxLength={300}
            value={subHeading}
            onChange={(e) => setSubHeading(e.target.value)}
            className="border-b-1 border-gray-300 py-2 mt-2 w-full text-sm outline-none focus:border-black"
          />
        </div>
        <div>
          <p>
            Writing as <span className="font-semibold">{user.name}</span>
          </p>
          <label htmlFor="topic" className="block text-sm py-5">
            Add up to {MAX_TAGS} topics, so readers can find your post. Press Enter after each one.
          </label>
          <div className="bg-gray-50 py-2 px-4 border border-gray-200 mb-5 flex gap-2 flex-wrap items-center">
            {tags.map((name) => (
              <span key={name} className="text-xs bg-white p-2 border border-gray-200 font-medium flex items-center gap-2">
                {name}
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  className="opacity-60 cursor-pointer"
                  onClick={() => setTags(tags.filter((t) => t !== name))}
                >
                  <RxCross1 className="text-[10px]" />
                </button>
              </span>
            ))}
            {tags.length < MAX_TAGS && (
              <input
                id="topic"
                value={tag}
                maxLength={30}
                onChange={(e) => setTag(e.target.value)}
                onKeyDown={onTagKey}
                placeholder="Add a topic ..."
                className="py-2 text-sm outline-none grow"
              />
            )}
          </div>
          <div className="flex gap-3 flex-wrap">
            <BlogNavButton className="bg-green-700 text-white" disabled={saving} onClick={() => submit(true)}>
              {saving ? "Saving..." : isPublic ? "Save changes" : "Publish now"}
            </BlogNavButton>
            <BlogNavButton className="bg-gray-100" disabled={saving} onClick={() => submit(false)}>
              {isPublic ? "Unpublish and keep as draft" : "Save as draft"}
            </BlogNavButton>
          </div>
          <ErrorText className="mt-4">{error}</ErrorText>
        </div>
      </div>
    </PopupDiv>
  );
};

export default WritePopup;
