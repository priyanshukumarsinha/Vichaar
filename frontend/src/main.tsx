import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Ask from "./component/Ask/Ask.tsx";
import About from "./component/About/About.tsx";
import Github from "./component/redirectGithub.tsx";
import Blog from "./component/Blogs/Blog.tsx";
import Write from "./component/Write/Write.tsx";
import EditPost from "./component/Write/EditPost.tsx";
import Profile from "./component/Profile/Profile.tsx";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/about" element={<About />} />
      <Route path="/ask" element={<Ask />} />
      <Route path="/github" element={<Github />} />
      <Route path="/blog/:id" element={<Blog />} />
      <Route path="/write" element={<Write />} />
      <Route path="/edit/:id" element={<EditPost />} />
      <Route path="/me" element={<Profile />} />
      <Route path="/u/" element={<Profile />} />
      <Route path="/u/:username" element={<Profile />} />
      <Route path="/settings" element={<Profile />} />
    </Routes>
  </BrowserRouter>
);
