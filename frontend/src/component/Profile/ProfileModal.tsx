import { useState } from "react";
import { useIsAuthStore } from "../../store/isAuthState";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import ProfileImage from "../ui/ProfileImage";
import Modal from "./Modal";
import { updateUser } from "../../api";
import { updateUserInput } from "vichaar-common";

const ProfileModal = ({ fn }: { fn: Function }) => {
  const storeUser = useIsAuthStore((state) => state.user);
  const setStoreUser = useIsAuthStore((state) => state.setUser);

  const [user, setUser] = useState(storeUser);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);



  const updateUserHandler = async () => {
    try {
      setLoading(true);
      setError(null); // Reset previous errors
      const validatedData = updateUserInput.safeParse({ name: user?.name ?? "", pronouns: user?.pronouns ?? "", bio: user?.bio ?? "" });

      if (!validatedData.success) {
        const errorList = validatedData.error;
        throw new Error(errorList.issues[0].message || "Invalid input data");
      }
      const updatedUser = await updateUser(validatedData.data);
      setUser(updatedUser);
      setStoreUser(updatedUser);


      fn(false);
    } catch (error: any) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Profile Information" fn={fn}>
      <div className="flex flex-col gap-7">
        <div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <label className="text-xs font-medium">Profile Picture</label>
          <div className="py-4  flex gap-5">
            <ProfileImage className="min-w-20 min-h-20" />
            <div className="">
              <div className="flex gap-3">
                <span className="text-sm cursor-pointer text-green-700">
                  Update
                </span>
                <span className="text-sm cursor-pointer text-red-700">
                  Remove
                </span>
              </div>
              <p className="text-sm opacity-70">
                Recommended: Square JPG, PNG, or GIF, at least 1,000 pixels per
                side.
              </p>
            </div>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium">Name*</label>
          <input
            type="text"
            className="outline-none bg-gray-100 rounded w-full py-2 px-3"
            value={user?.name ?? ""}
            onChange={(e) =>
              setUser((prevUser) =>
                prevUser ? { ...prevUser, name: e.target.value } : prevUser
              )
            }
          />
        </div>
        <div>
          <label className="text-xs font-medium">Pronouns</label>
          <input
            type="text"
            className="outline-none bg-gray-100 rounded w-full py-2 px-3"
            value={user?.pronouns ?? ""}
            onChange={(e) => setUser((prevUser) => prevUser ? { ...prevUser, pronouns: e.target.value } : prevUser)}
          />
        </div>
        <div>
          <label className="text-xs font-medium">Short bio</label>
          <textarea
            className="outline-none bg-gray-100 rounded w-full py-2 h-20 px-3"
            value={user?.bio ?? ""}
            onChange={(e) => setUser((prevUser) => prevUser ? { ...prevUser, bio: e.target.value } : prevUser)}
          ></textarea>
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <BlogNavButton
          className="border border-green-900 text-green-600"
          onClick={() => fn(false)}
        >
          Cancel
        </BlogNavButton>
        <BlogNavButton
          className="bg-green-800/40 text-white"
          onClick={updateUserHandler}
        >
          {loading ? "Saving..." : "Save"}
        </BlogNavButton>
      </div>
    </Modal>
  );
};

export default ProfileModal;
