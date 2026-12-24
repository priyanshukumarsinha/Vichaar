import { ReactNode, useEffect } from "react";
import PopupClose from "./PopupClose";

// Covers the page. Escape and the cross close it.
const PopupDiv = ({ children, label, onClose, wide }: {
  children: ReactNode;
  label: string;
  onClose: () => void;
  wide?: boolean;
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // the page behind must not scroll
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-white/95 flex justify-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`w-full relative bg-white h-full overflow-y-auto shadow-lg ${wide ? "lg:w-4/5" : "md:w-[70%] lg:w-1/2"}`}
      >
        <PopupClose fn={onClose} />
        <div className="min-h-full flex flex-col justify-center items-center px-5 py-14">{children}</div>
      </div>
    </div>
  );
};

export default PopupDiv;
