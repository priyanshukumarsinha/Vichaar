import { memo } from "react";
import FooterNavLinks from "./components/FooterNavLinks";

const Footer = ({ className = "border-gray-200" }: { className?: string }) => {
  return (
    <footer className={`border-t-1 w-full bg-white ${className}`}>
      <FooterNavLinks />
    </footer>
  );
};

export default memo(Footer);
