import { useState } from "react";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import PopupClose from "../Popup/components/PopupClose";
import WritePopupContainer from "./WritePopupContainer";
import { RxCross1 } from "react-icons/rx";
import { useIsAuthStore } from "../../store/isAuthState";
import { useNavigate } from "react-router-dom";
import { createPostInput } from "vichaar-common";
import { publishBlog } from "../../api/index";
import { OutputBlockData } from "@editorjs/editorjs";

const getFirstBlockText = (blockType: 'header' | 'paragraph') => {
  try {
    const blocks = localStorage.getItem("blog") || "";
    const parsedBlocks = JSON.parse(blocks);
    return parsedBlocks.find((block: OutputBlockData) => block?.type === blockType)?.data.text ?? "";
  }
  catch {
    return "";
  }
}

const getSubHeading = () => {
  const subheading = getFirstBlockText('paragraph');
  if (subheading.length > 196) {
    return subheading.slice(0, 196) + " ...";
  }
  return subheading;
}

const WritePopup = ({ setShowPreview }: { setShowPreview: Function }) => {
  const user = useIsAuthStore((state) => (state.user))
  const [heading, setHeading] = useState(() => getFirstBlockText('header'));
  const [subHeading, setSubHeading] = useState(() => getSubHeading());
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);

  // const [loading, setLoading] = useState(false);
  const navigation = useNavigate()

  const publish = async () => {
    // setLoading(true);
    setIsPublishing(true);
    const blogData = JSON.parse(localStorage.getItem("blog") || "{}");

    const validatedData = createPostInput.safeParse({
      title: heading,
      subHeading,
      content: JSON.stringify(blogData),
      published: true
    });

    if (!validatedData.success) {
      setError(true);
      // we always show the first error first
      setErrorMessage(validatedData.error.issues[0].message);
      return;
    }

    try {
      await publishBlog(validatedData.data);
      setShowPreview(false);
      localStorage.removeItem("blog");
      navigation(`/me`);
    } catch (error) {
      setError(true);
      setErrorMessage("Failed to publish the blog. Please try again.");
    } finally {
      setIsPublishing(false);
    }
  }

  const onValueChange = ({ e, setter }: { e: React.ChangeEvent<HTMLInputElement>, setter: Function }) => {
    setError(false);
    setErrorMessage("");
    setter(e.target.value);
  }

  return (
    <WritePopupContainer>
      <PopupClose
        fn={() => {
          setShowPreview();
        }}
      />
      <div className="block lg:flex w-full justify-between items-center">
        <div className="w-full px-5 sm:px-15 mt-20 md:p-0 lg:w-[45%] mb-16 lg:mb-0 lg:h-full ">
          <div>
            <h2 className="font-bold opacity-80">Story Preview</h2>
            <img src="#" alt="" />
            <div className="w-full px-16 py-20 my-2 bg-gray-50 text-xs leading-5 text-center font-medium">
              <p className="opacity-50">
                Include a high-quality image in your story to make it more
                inviting to readers.
              </p>
            </div>
          </div>
          <div className="my-4">
            <input
              type="text"
              placeholder="Write a Preview Title ..."
              value={heading}
              onChange={(e) => onValueChange({ e, setter: setHeading })}
              className="border-b-1 border-gray-300 py-1 my-2 w-full font-bold outline-none"
            />
            <input
              type="text"
              placeholder="Write a preview subtitle ..."
              value={subHeading}
              onChange={(e) => onValueChange({ e, setter: setSubHeading })}
              className="border-b-1 border-gray-300 py-1 my-2 w-full text-xs outline-none opacity-60 font-medium"
            />
            <p className="opacity-50 text-xs leading-5 font-medium my-3">
              <strong>Note:</strong> Changes here will affect how your story
              appears in public places like Vichaar's homepage — not the contents of the story itself.
            </p>
          </div>
        </div>
        <div className="w-full px-5 sm:px-15 mt-20 md:p-0 lg:w-[45%] mb-10 lg:mb-0 lg:h-full">
          <p>
            Publishing to : <span className="font-semibold">{user?.name}</span>
          </p>
          <p className="text-sm py-5">
            Add or change topics (up to 5) so readers know what your story is
            about
          </p>
          <div className="bg-gray-50 py-2 px-5 border border-gray-200 mb-5 flex gap-3 flex-wrap">
            {tags.length > 0 &&
              tags.map((tag, index) => {
                return (
                  <button
                    key={index}
                    className="text-xs bg-white p-2 border border-gray-200 font-medium flex justify-between items-center"
                  >
                    {tag}
                    <span className="pl-3 opacity-60 cursor-pointer">
                      <RxCross1
                        className="text-[10px]"
                        onClick={() => {
                          setTags(tags.filter((t) => t !== tag));
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            <input
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setTags([...tags, (e.target as HTMLInputElement).value]);
                  (e.target as HTMLInputElement).value = "";
                }
              }}
              type="text"
              placeholder="Add a topic ..."
              className=" py-2 text-xs outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 items-start">
            {error && <p className="text-red-500 text-xs">{errorMessage}</p>}
            <BlogNavButton
              className={error ? "bg-red-500 text-white text-xs opacity-80" : "bg-green-600 text-white text-xs opacity-80 disabled:bg-gray-400 disabled:cursor-not-allowed"}
              onClick={publish}
              disabled={isPublishing}
            >
              Publish Now
            </BlogNavButton>
          </div>
        </div>
      </div>
    </WritePopupContainer>
  );
};

export default WritePopup;
