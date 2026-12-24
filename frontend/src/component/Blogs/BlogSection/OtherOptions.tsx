import { useState } from "react";
import { CiShare1 } from "react-icons/ci";
import { PiBookmarksSimpleFill, PiBookmarksThin } from "react-icons/pi";
import { errorMessage } from "../../../handlers/postApi";
import { useAuthStore } from "../../../store/authState";
import { useBookmarkStore } from "../../../store/bookmarkState";
import { useIsAuthStore } from "../../../store/isAuthState";

// Save a post for later, and share it
const OtherOptions = ({ postId, title }: { postId: string; title: string }) => {
  const isAuth = useIsAuthStore((state) => state.isAuth);
  const openPopup = useAuthStore((state) => state.openPopup);
  const saved = useBookmarkStore((state) => state.ids.includes(postId));
  const toggle = useBookmarkStore((state) => state.toggle);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const say = (text: string) => {
    setNote(text);
    setTimeout(() => setNote(""), 3000);
  };

  const onBookmark = async () => {
    if (!isAuth) return openPopup(true);
    setBusy(true);
    try {
      await toggle(postId);
    } catch (error) {
      say(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const onShare = async () => {
    const url = `${window.location.origin}/blog/${postId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        say("Link copied");
      }
    } catch (error) {
      // closing the share menu is not a problem
      if ((error as Error)?.name !== "AbortError") say("Copy the link from the address bar");
    }
  };

  const buttonClass = "p-2 text-xl opacity-70 hover:opacity-100 cursor-pointer";

  return (
    <div className="flex items-center gap-2">
      <span role="status" className="text-xs opacity-70">{note}</span>
      <button
        type="button"
        className={buttonClass}
        aria-label={saved ? "Remove from saved posts" : "Save this post"}
        aria-pressed={saved}
        disabled={busy}
        onClick={onBookmark}
      >
        {saved ? <PiBookmarksSimpleFill /> : <PiBookmarksThin />}
      </button>
      <button type="button" className={buttonClass} aria-label="Share this post" onClick={onShare}>
        <CiShare1 />
      </button>
    </div>
  );
};

export default OtherOptions;
