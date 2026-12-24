interface PopupInputProps {
  label: string;
  type?: string;
  value: string;
  changeValue: (value: string) => void;
  autoComplete?: string;
  hint?: string;
  required?: boolean;
  minLength?: number;
  autoFocus?: boolean;
}

const PopupInput = ({ label, type = "text", value, changeValue, hint, required = true, ...rest }: PopupInputProps) => {
  return (
    <label className="block font-medium text-sm mt-4">
      {label}
      <input
        {...rest}
        type={type}
        required={required}
        value={value}
        onChange={(e) => changeValue(e.target.value)}
        className="block w-full outline-none bg-gray-100 px-4 py-3 mt-1 text-base font-normal rounded focus:bg-gray-50 focus:ring-1"
      />
      {hint && <span className="block text-xs font-normal opacity-70 mt-1">{hint}</span>}
    </label>
  );
};

export default PopupInput;
