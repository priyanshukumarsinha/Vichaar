import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import App from "./App.tsx";
import About from "./component/About/About.tsx";
import Legal from "./component/About/Legal.tsx";
import AllBlogs from "./component/AllBlogs/AllBlogs.tsx";
import SavedPosts from "./component/AllBlogs/SavedPosts.tsx";
import Ask from "./component/Ask/Ask.tsx";
import Blog from "./component/Blogs/Blog.tsx";
import NotFound from "./component/NotFound.tsx";
import AuthPopup from "./component/Popup/AuthPopup.tsx";
import Profile from "./component/Profile/Profile.tsx";
import Github from "./component/redirectGithub.tsx";
import ScrollToTop from "./component/ScrollToTop.tsx";
import "./handlers/session.ts";
import "./index.css";

// The editor is large, so only people who write download it
const Write = lazy(() => import("./component/Write/Write.tsx"));
const EditPost = lazy(() => import("./component/Write/EditPost.tsx"));

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ScrollToTop />
    <AuthPopup />
    <Suspense fallback={<p className="p-10 text-center">Loading...</p>}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/explore" element={<AllBlogs />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Legal page="privacy" />} />
        <Route path="/terms" element={<Legal page="terms" />} />
        <Route path="/ask" element={<Ask />} />
        <Route path="/github" element={<Github />} />
        <Route path="/blog/:id" element={<Blog />} />
        <Route path="/write" element={<Write key="new" />} />
        <Route path="/edit/:id" element={<EditPost />} />
        <Route path="/drafts" element={<SavedPosts key="drafts" list="drafts" />} />
        <Route path="/saved" element={<SavedPosts key="saved" list="saved" />} />
        <Route path="/me" element={<Profile />} />
        <Route path="/settings" element={<Profile settings />} />
        <Route path="/u/:username" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);
