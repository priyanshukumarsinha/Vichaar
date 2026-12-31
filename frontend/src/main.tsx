import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import About from "./component/About/About.tsx";
import Github from "./component/redirectGithub.tsx";
import Blog from "./component/Blogs/Blog.tsx";
import Write from "./component/Write/Write.tsx";
import Profile from "./component/Profile/Profile.tsx";
import Terms from "./component/Terms/Terms.tsx";
import PrivacyPolicy from "./component/PrivacyPolicy/PrivacyPolicy.tsx";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/about" element={<About />} />
      <Route path="/github" element={<Github />} />
      <Route path="/blog/:id" element={<Blog />} />
      <Route path="/write" element={<Write />} />
      <Route path="/me" element={<Profile />} />
      <Route path="/u/" element={<Profile />} />
      <Route path="/u/:username" element={<Profile />} />
      <Route path="/settings" element={<Profile />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
    </Routes>
  </BrowserRouter>
);
