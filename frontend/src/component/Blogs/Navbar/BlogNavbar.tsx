import { memo } from "react";
import Logo from "../../Home/Navbar/components/Logo";
import SearchInput from "../SearchInput/SearchInput";
import BlogNavLinks from "./BlogNavLinks";

const BlogNavbar = () => {
  return (
    <header className="border-b-1 border-gray-100 py-3 px-3 sm:px-5 flex justify-between items-center w-full">
      <div className="flex items-center gap-10">
        <Logo />
        <SearchInput className="hidden md:flex" />
      </div>
      <BlogNavLinks />
    </header>
  );
};

export default memo(BlogNavbar);
