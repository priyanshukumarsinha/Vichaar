import { RxCross1 } from "react-icons/rx";

const PopupClose = ({ fn }: { fn: () => void }) => {
  return (
    <button
      type="button"
      aria-label="Close"
      className="absolute top-5 right-5 opacity-50 hover:opacity-100 cursor-pointer p-2"
      onClick={fn}
    >
      <RxCross1 />
    </button>
  );
};

export default PopupClose;
