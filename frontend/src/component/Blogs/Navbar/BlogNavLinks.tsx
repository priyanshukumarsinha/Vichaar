import { useState } from "react";
import { CiChat1, CiSearch } from "react-icons/ci";
import { TfiPencilAlt } from "react-icons/tfi";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../store/authState";
import { Draft, useEditorStore } from "../../../store/editorState";
import { useIsAuthStore } from "../../../store/isAuthState";
import WritePopup from "../../Write/WritePopup";
import BlogNavButton from "./BlogNavButton";
import ProfileIcon from "./ProfileIcon";

const BlogNavLinks = () => {
  const openPopup = useAuthStore((state) => state.openPopup);
  const isAuthenticated = useIsAuthStore((state) => state.isAuth);
  const { readDraft, editing } = useEditorStore();
  const [draft, setDraft] = useState<Draft | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isWriting = pathname === "/write" || pathname.startsWith("/edit/");

  return (
    <nav className="flex sm:gap-2 items-center">
      {isWriting ? (
        <BlogNavButton
          className="bg-green-700 text-white text-xs"
          disabled={!readDraft}
          onClick={async () => readDraft && setDraft(await readDraft())}
        >
          {editing?.published ? "Save changes" : "Publish"}
        </BlogNavButton>
      ) : (
        <>
          <BlogNavButton label="Search" className="md:hidden px-3" onClick={() => navigate("/explore")}>
            <CiSearch className="text-2xl" />
          </BlogNavButton>
          <BlogNavButton label="Ask this blog" className="flex items-center gap-2 px-3" onClick={() => navigate("/ask")}>
            <CiChat1 className="text-2xl" />
            <span className="hidden sm:inline">Ask</span>
          </BlogNavButton>
          <BlogNavButton
            label="Write"
            className={`items-center gap-2 px-3 ${isAuthenticated ? "flex" : "hidden sm:flex"}`}
            onClick={() => (isAuthenticated ? navigate("/write") : openPopup(true))}
          >
            <TfiPencilAlt className="text-xl" />
            <span className="hidden sm:inline">Write</span>
          </BlogNavButton>
        </>
      )}

      {draft && <WritePopup draft={draft} onClose={() => setDraft(null)} />}

      {isAuthenticated ? (
        <ProfileIcon />
      ) : (
        <>
          <BlogNavButton className="bg-green-700 text-white text-xs hidden sm:block" onClick={() => openPopup(false)}>
            Sign up
          </BlogNavButton>
          <BlogNavButton onClick={() => openPopup(true)}>Sign in</BlogNavButton>
        </>
      )}
    </nav>
  );
};

export default BlogNavLinks;
