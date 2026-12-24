import { useState } from "react";
import { useIsAuthStore } from "../../store/isAuthState";
import {
  ChangePasswordModal,
  DeleteAccountModal,
  EmailModal,
  ProfileModal,
  UsernameModal,
} from "./SettingsModals";

const modals = {
  email: EmailModal,
  username: UsernameModal,
  profile: ProfileModal,
  password: ChangePasswordModal,
  delete: DeleteAccountModal,
};

const ProfileSettings = () => {
  const user = useIsAuthStore((state) => state.user);
  const [open, setOpen] = useState<keyof typeof modals | null>(null);
  const OpenModal = open && modals[open];

  const settings: { id: keyof typeof modals; label: string; value?: string }[] = [
    { id: "email", label: "Email address", value: user.email },
    { id: "username", label: "Username", value: user.username },
    { id: "profile", label: "Name, pronouns and bio", value: user.name },
    { id: "password", label: "Password" },
  ];

  return (
    <>
      <ul className="py-4 mb-2">
        {settings.map(({ id, label, value }) => (
          <li key={id} className="flex justify-between items-center gap-5 text-sm py-4 border-b border-gray-100">
            <div className="min-w-0">
              <p className="font-medium">{label}</p>
              {value && <p className="opacity-60 truncate">{value}</p>}
            </div>
            <button type="button" className="underline cursor-pointer" aria-label={`Change ${label.toLowerCase()}`} onClick={() => setOpen(id)}>
              Change
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="font-medium text-red-600 text-sm cursor-pointer mb-12" onClick={() => setOpen("delete")}>
        Delete account
      </button>
      {OpenModal && <OpenModal onClose={() => setOpen(null)} />}
    </>
  );
};

export default ProfileSettings;
