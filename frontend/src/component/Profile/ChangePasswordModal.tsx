import { useState, useCallback } from "react";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import Modal from "./Modal";
import ErrorMessage from "../Popup/Email/ErrorMessage";
import { changePassword } from "../../api/index";

const ChangePasswordModal = ({ fn }: { fn: Function }) => {
  const [loading, setLoading] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");

  const changePasswordHandler = useCallback(async () => {
    setError("");
    setLoading(true);
    try{
        await changePassword(oldPassword, newPassword);
        console.log("Password Updated Successfully!");
        fn(false);
    }
    catch (error: any) {
      setError(error.message);
    }
    finally {
      setLoading(false);
    }
  }, [oldPassword, newPassword, fn]);

  return (
    <Modal title="Change Password" fn={fn}>
      {error && <ErrorMessage message={error} />}

      <InputField
        label="Enter Your Old Password:"
        value={oldPassword}
        onChange={(e) => {
          setError("");
          setOldPassword(e.target.value);
        }}
      />

      <InputField
        label="Create New Password:"
        value={newPassword}
        onChange={(e) => {
          setError("");
          setNewPassword(e.target.value);
        }}
      />

      <div className="flex justify-end gap-3 pt-5">
        <BlogNavButton
          className="border border-red-900 text-green-600"
          onClick={() => fn(false)}
        >
          Cancel
        </BlogNavButton>
        <BlogNavButton
          className="bg-green-800 text-white"
          disabled={!oldPassword || !newPassword}
          onClick={changePasswordHandler}
        >
          {loading ? "Changing ..." : "Save"}
        </BlogNavButton>
      </div>
    </Modal>
  );
};

const InputField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => (
  <>
    <p className="text-sm mt-2 mb-2 opacity-70 font-medium">{label}</p>
    <input
      type="password"
      value={value}
      onChange={onChange}
      className="outline-none bg-gray-100 rounded w-full py-2 px-3 font-medium text-sm"
    />
  </>
);

export default ChangePasswordModal;
