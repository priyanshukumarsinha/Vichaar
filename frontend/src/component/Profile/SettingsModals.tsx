import { useState } from "react";
import { changePassword, deleteAccount, updateUser } from "../../handlers/userApi";
import { useIsAuthStore } from "../../store/isAuthState";
import PopupInput from "../Popup/Email/PopupInput";
import Modal from "./Modal";

interface ModalProps {
  onClose: () => void;
}

export const EmailModal = ({ onClose }: ModalProps) => {
  const { user, setUser } = useIsAuthStore();
  const [email, setEmail] = useState(user.email ?? "");
  return (
    <Modal title="Email address" onClose={onClose} disabled={email === user.email} onSave={async () => setUser(await updateUser({ email }))}>
      <PopupInput label="Email" type="email" value={email} changeValue={setEmail} autoComplete="email" hint="You sign in with this address. It is not shown to readers." />
    </Modal>
  );
};

export const UsernameModal = ({ onClose }: ModalProps) => {
  const { user, setUser } = useIsAuthStore();
  const [username, setUsername] = useState(user.username ?? "");
  return (
    <Modal title="Username" onClose={onClose} disabled={username === user.username} onSave={async () => setUser(await updateUser({ username }))}>
      <PopupInput
        label="Username"
        value={username}
        changeValue={setUsername}
        autoComplete="username"
        hint={`Your page will be ${window.location.host}/u/${username}. Links to the old name stop working.`}
      />
    </Modal>
  );
};

export const ProfileModal = ({ onClose }: ModalProps) => {
  const { user, setUser } = useIsAuthStore();
  const [name, setName] = useState(user.name ?? "");
  const [pronouns, setPronouns] = useState(user.pronouns ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  return (
    <Modal title="Profile" onClose={onClose} onSave={async () => setUser(await updateUser({ name, pronouns, bio }))}>
      <PopupInput label="Name" value={name} changeValue={setName} autoComplete="name" />
      <PopupInput label="Pronouns" value={pronouns} changeValue={setPronouns} required={false} />
      <label className="block font-medium text-sm mt-4">
        Short bio
        <textarea
          value={bio}
          maxLength={500}
          rows={4}
          onChange={(e) => setBio(e.target.value)}
          className="block w-full outline-none bg-gray-100 rounded mt-1 py-2 px-4 text-base font-normal focus:ring-1"
        />
      </label>
    </Modal>
  );
};

export const ChangePasswordModal = ({ onClose }: ModalProps) => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  return (
    <Modal title="Change password" onClose={onClose} onSave={() => changePassword(oldPassword, newPassword)}>
      <PopupInput label="Old password" type="password" value={oldPassword} changeValue={setOldPassword} autoComplete="current-password" />
      <PopupInput label="New password" type="password" value={newPassword} changeValue={setNewPassword} autoComplete="new-password" minLength={6} hint="At least 6 characters" />
    </Modal>
  );
};

export const DeleteAccountModal = ({ onClose }: ModalProps) => {
  const signOut = useIsAuthStore((state) => state.signOut);
  const [confirmation, setConfirmation] = useState("");
  return (
    <Modal
      title="Delete account"
      action="Delete my account"
      danger
      onClose={onClose}
      disabled={confirmation !== "delete"}
      onSave={async () => {
        await deleteAccount();
        signOut();
      }}
    >
      <p className="text-sm">
        This deletes your account, posts, drafts, comments, likes and pictures. It cannot be undone.
      </p>
      <PopupInput label="Type “delete” to confirm" value={confirmation} changeValue={setConfirmation} />
    </Modal>
  );
};
