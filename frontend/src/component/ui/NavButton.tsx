import React from "react";

interface NavButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

const NavButton = ({ onClick, children, className = "", type = "button", disabled }: NavButtonProps) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`cursor-pointer text-sm opacity-90 hover:opacity-100 disabled:opacity-50 bg-black px-5 py-3 text-white rounded-full font-medium ${className}`}
    >
      {children}
    </button>
  );
};

export default NavButton;
