import { FormEvent, ReactNode, useEffect } from "react";
import useSave from "../../hooks/useSave";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import PopupClose from "../Popup/components/PopupClose";
import ErrorText from "../ui/ErrorText";

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onSave: () => Promise<unknown>;
  action?: string;
  danger?: boolean;
  disabled?: boolean;
}

// A small form over the page. It closes only when saving worked, so a problem
// is shown next to what the person typed.
const Modal = ({ title, children, onClose, onSave, action = "Save", danger, disabled }: ModalProps) => {
  const { saving, error, save } = useSave();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(async () => {
      await onSave();
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex justify-center items-center p-4">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-white rounded w-full max-w-[480px] max-h-full overflow-y-auto p-7 relative shadow-md"
      >
        <PopupClose fn={onClose} />
        <h2 className="text-center font-bold pb-4 text-lg">{title}</h2>
        {children}
        <ErrorText className="mt-4">{error}</ErrorText>
        <div className="flex justify-end gap-3 pt-6">
          <BlogNavButton className="border border-gray-300" onClick={onClose}>
            Cancel
          </BlogNavButton>
          <BlogNavButton
            type="submit"
            className={`text-white ${danger ? "bg-red-800" : "bg-green-800"}`}
            disabled={saving || disabled}
          >
            {saving ? "Please wait..." : action}
          </BlogNavButton>
        </div>
      </form>
    </div>
  );
};

export default Modal;
