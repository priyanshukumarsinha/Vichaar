import { ReactNode } from "react";

interface HeadingProps {
  children: ReactNode;
  className?: string;
}

const AllBlogsHeading = ({ children, className = "" }: HeadingProps) => {
  return (
    <h2 className={`font-black text-[25px] py-2  ${className}`}>{children}</h2>
  );
};

export default AllBlogsHeading;
