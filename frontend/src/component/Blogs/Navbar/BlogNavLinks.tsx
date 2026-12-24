import ProfileIcon from "./ProfileIcon";
import { TfiPencilAlt } from "react-icons/tfi";
import BlogNavButton from "./BlogNavButton";
import { useAuthStore } from "../../../store/authState";
import AuthPopup from "../../Popup/AuthPopup";
// import { PiBellThin } from "react-icons/pi";
import { CiChat1, CiSearch } from "react-icons/ci";
import { useIsAuthStore } from "../../../store/isAuthState";
import { useLocation, useNavigate } from "react-router-dom";
import WritePopup from "../../Write/WritePopup";
import { useState } from "react";
import { useEditorStore } from "../../../store/editorState";

const BlogNavLinks = () => {
  const openPopup = useAuthStore((state) => state.openPopup);
  const isAuthenticated = useIsAuthStore((state) => state.isAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const [showPreview, setShowPreview] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const saveDraft = useEditorStore((state) => state.saveDraft);
  const isEditing = location.pathname.startsWith("/edit/");
  const isWriting = location.pathname === "/write" || isEditing;

  // Save first, so the last few seconds of typing are published too
  const openPreview = async () => {
    await saveDraft?.();
    setShowPreview(true);
  };

  return (
    <nav className="flex gap-2 items-center">
      <AuthPopup />
      {!isWriting && (
        <BlogNavButton
          className="flex items-center justify-center gap-2"
          onClick={() => navigate("/ask")}
        >
          <CiChat1 className="text-2xl" title="Ask this blog" />
          <span className="hidden sm:inline">Ask</span>
        </BlogNavButton>
      )}
      {
        // show the write button unless the editor is already open
        !isWriting ? (
          <BlogNavButton
            className="items-center justify-center gap-2 hidden sm:flex"
            onClick={
              isAuthenticated
                ? () => {
                    navigate("/write");
                  }
                : () => openPopup(true)
            }
          >
            <TfiPencilAlt className="text-xl" />
            Write
          </BlogNavButton>
        ) : (
          <BlogNavButton
            className="bg-green-700 text-white text-xs opacity-80"
            disabled={!saveDraft}
            onClick={openPreview}
          >
            {isEditing ? "Save changes" : "Publish"}
          </BlogNavButton>
        )
      }

      {showPreview && <WritePopup setShowPreview={() => setShowPreview(false)} />}

      {!isAuthenticated ? (
        <>
          <BlogNavButton
            className="bg-green-700 text-white text-xs opacity-80"
            onClick={() => openPopup(false)}
          >
            Sign up
          </BlogNavButton>
          <BlogNavButton onClick={() => openPopup(true)}>Sign in</BlogNavButton>
        </>
      ) : (
        <div className="flex">
          {!isWriting && (
            <>
              <BlogNavButton className="items-center justify-center gap-2 flex sm:hidden">
                <CiSearch className="text-2xl" />
              </BlogNavButton>
              <BlogNavButton
                className="items-center justify-center gap-2 flex sm:hidden"
                onClick={() => navigate("/write")}
              >
                <TfiPencilAlt className="text-xl" />
              </BlogNavButton>
            </>
          )}
          {/* <BlogNavButton>
            <PiBellThin className="text-2xl" />
          </BlogNavButton> */}
        </div>
      )}
      {!isAuthenticated && <ProfileIcon className="hidden sm:flex" show = {showMenu} fn= {setShowMenu} />}
      {isAuthenticated && <ProfileIcon show = {showMenu} fn= {setShowMenu}/>}
    </nav>
  );
};

export default BlogNavLinks;
