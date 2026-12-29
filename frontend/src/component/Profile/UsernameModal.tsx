import { useState } from "react";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import Modal from "./Modal";
import { updateUser } from "../../api";
import { updateUserInput } from "vichaar-common";

const UsernameModal = ({ fn }: { fn: Function }) => {
  const user = useIsAuthStore((state) => state.user);
  const setUser = useIsAuthStore((state) => state.setUser);
  const [username, setUsername] = useState(user?.username || "");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  const changeUsernameHandler = async () => {
    try {
      setLoading(true);
      setError(""); // Reset previous errors
      const validatedData = updateUserInput.safeParse({ username });

      if (!validatedData.success) {
        const errorList = validatedData.error;
        throw new Error(errorList.issues[0].message || "Invalid input data");
      }
      const updatedUser = await updateUser(validatedData.data);
      setUser(updatedUser);
      fn(false);
    } catch (error: any) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Username" fn={fn}>
      {error && (
        <p className="text-red-600 text-sm font-medium py-2">{error}</p>
      )}
      <input
        type="text"
        className="outline-none bg-gray-100 rounded w-full py-2 px-3 font-medium text-sm"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <div className="flex justify-between">
        <p className="text-xs opacity-70 font-medium py-2">
          vichaar.live/@{username}
        </p>
        <p className="text-xs opacity-70 font-medium py-2">9/30</p>
      </div>
      <div className="flex justify-end gap-3">
        <BlogNavButton
          className="border border-green-900 text-green-600"
          onClick={() => fn(false)}
        >
          Cancel
        </BlogNavButton>
        <BlogNavButton
          className="bg-green-800 text-white"
          onClick={() => {
            changeUsernameHandler();
          }}
          disabled={user?.name === username}
        >
          {loading ? "Saving..." : "Save"}
        </BlogNavButton>
      </div>
    </Modal>
  );
};

export default UsernameModal;
