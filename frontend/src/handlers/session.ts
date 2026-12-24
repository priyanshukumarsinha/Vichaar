import axios from "axios";
import { useAuthStore } from "../store/authState";
import { useBookmarkStore } from "../store/bookmarkState";
import { useIsAuthStore } from "../store/isAuthState";
import { isStatus } from "./postApi";

// When the server no longer accepts the sign-in, sign out and ask again
axios.interceptors.response.use(undefined, (error) => {
  if (isStatus(error, 401) && useIsAuthStore.getState().isAuth) {
    useIsAuthStore.getState().signOut();
    useAuthStore.getState().openPopup(true);
  }
  return Promise.reject(error);
});

// Bookmarks follow whoever is signed in
const loadBookmarks = (isAuth: boolean) => {
  const { load, clear } = useBookmarkStore.getState();
  if (!isAuth) return clear();
  load().catch((error) => console.error("Error fetching bookmarks:", error));
};

loadBookmarks(useIsAuthStore.getState().isAuth);
useIsAuthStore.subscribe((now, before) => {
  if (now.user.id !== before.user.id) loadBookmarks(now.isAuth);
});
