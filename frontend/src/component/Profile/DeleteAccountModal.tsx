import { useState } from "react";
import BlogNavButton from "../Blogs/Navbar/BlogNavButton";
import Modal from "./Modal";
import { useIsAuthStore } from "../../store/isAuthState";
import { useNavigate } from "react-router-dom";
import { deleteAccount } from "../../api";

const DeleteAccountModal = ({fn}:{fn:Function}) => {
  const [loading, setLoading] = useState(false);
    const setUser = useIsAuthStore((state) => state.setUser);
    const navigate = useNavigate();
    const setIsAuth = useIsAuthStore((state)=> state.setIsAuth)

    const [confirmation, setConfirmation] = useState("");

    const [error, setError] = useState<string | null>(null);

    const deleteAccountHandler = async () => {
      try {
        setLoading(true);
        setError(null); // Reset previous errors
    
        await deleteAccount();

        setUser(null);
        setIsAuth(false);
        navigate("/");
        fn(false);
      } catch (error: any) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    
  return (
    <Modal title="Delete Account" fn={fn} >
      <p className="text-sm mb-5 opacity-70 font-medium">
        We’re sorry to see you go. Once your account is deleted, all of your content will be permanently gone.
      </p>
      <p className="text-sm opacity-70 font-medium">To confirm deletion, type “delete” below:</p>

      {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

      <input 
      value={confirmation}
      onChange={(e)=>setConfirmation(e.target.value)}
      type="text" className="outline-none bg-gray-100 rounded w-full py-2 px-3 font-medium text-sm" />
      <div className="flex justify-end gap-3 pt-5">
        <BlogNavButton className="border border-red-900 text-red-600" onClick={()=>fn(false)}>Cancel</BlogNavButton>
        <BlogNavButton className="bg-red-800 text-white" disabled= {confirmation!=="delete"} onClick={deleteAccountHandler}>
        {loading ? "Deleting ..." : "Delete"}
        </BlogNavButton>
      </div>
    </Modal>
  );
}


export default DeleteAccountModal
  