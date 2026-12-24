import { ReactNode } from "react";

const PopupHeading = ({ children }: { children: ReactNode }) => {
  return(
    <div className="font-serif">
      <h1 className="text-3xl text-center pb-4">{children}</h1>
    </div>
  )
};

export default PopupHeading;
