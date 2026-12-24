import { create } from "zustand";
import { getBookmarkIds, toggleBookmark } from "../handlers/postApi";

interface BookmarkState {
  ids: string[];
  load: () => Promise<void>;
  clear: () => void;
  toggle: (postId: string) => Promise<void>;
}

// The posts this reader saved. One list, so every card and post page agrees.
export const useBookmarkStore = create<BookmarkState>((set) => ({
  ids: [],
  load: async () => set({ ids: await getBookmarkIds() }),
  clear: () => set({ ids: [] }),
  toggle: async (postId) => {
    const bookmarked = await toggleBookmark(postId);
    set(({ ids }) => {
      const others = ids.filter((id) => id !== postId);
      return { ids: bookmarked ? [postId, ...others] : others };
    });
  },
}));
