import { useState } from "react";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import Modal from "./Modal";
import { updateUser } from "../../api";

const EmailModal = ({ fn }: { fn: Function }) => {
  const user = useIsAuthStore((state) => state.user);
  const setUser = useIsAuthStore((state) => state.setUser);
  const [userEmail, setUserEmail] = useState<string>(user?.email || "");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const changeEmailHandler = async () => {
    try {
      setLoading(true);
      setError(""); // Reset previous errors

      const updatedUser = await updateUser({ email: userEmail });
      setUser(updatedUser);
    } catch (error: any) {
      console.error("Error updating email:", error);
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
      fn(false);
    }
  };

  return (
    <Modal title="Email Address" fn={fn}>
      {error && (
        <p className="text-red-600 text-sm font-medium py-2">{error}</p>
      )}
      <input
        type="text"
        className="outline-none bg-gray-100 rounded w-full py-2 px-3 font-medium text-sm"
        value={userEmail}
        onChange={(e) => setUserEmail(e.target.value)}
      />
      <p className="text-xs mb-5 opacity-70 font-medium py-2">
        You can sign into Medium with this email address.
      </p>
      <div className="flex justify-end gap-3">
        <BlogNavButton
          className="border border-green-900 text-green-600"
          onClick={() => fn(false)}
        >
          Cancel
        </BlogNavButton>
        <BlogNavButton
          className="bg-green-800 text-white"
          onClick={() => changeEmailHandler()}
          disabled={user?.email === userEmail}
        >
          {loading ? "Saving..." : "Save"}
        </BlogNavButton>
      </div>
    </Modal>
  );
};

export default EmailModal;
