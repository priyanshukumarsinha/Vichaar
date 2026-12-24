import { ReactNode } from "react";

interface BlogNavButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  label?: string; // for buttons that show only an icon
}

const BlogNavButton = ({ children, className = "", disabled, onClick, type = "button", label }: BlogNavButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`rounded-full text-sm font-medium h-[35px] cursor-pointer disabled:cursor-default disabled:opacity-60 px-4 whitespace-nowrap ${className}`}
    >
      {children}
    </button>
  );
};

export default BlogNavButton;
