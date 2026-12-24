import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useIsAuthStore } from "../../../store/isAuthState";
import ProfileImage from "../../ui/ProfileImage";

const links = [
  { label: "Profile", path: "/me" },
  { label: "Drafts", path: "/drafts" },
  { label: "Saved posts", path: "/saved" },
  { label: "Settings", path: "/settings" },
];

const ProfileIcon = () => {
  const { user, signOut } = useIsAuthStore();
  const [show, setShow] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // a click anywhere else, or Escape, closes the menu
  useEffect(() => {
    if (!show) return;
    const onClick = (e: MouseEvent) => !menu.current?.contains(e.target as Node) && setShow(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShow(false);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [show]);

  const itemClass = "block w-full text-left cursor-pointer p-4 hover:opacity-100 opacity-70 text-sm font-medium";

  return (
    <div ref={menu} className="relative ml-1 sm:ml-3">
      <button
        type="button"
        aria-label="Your account"
        aria-expanded={show}
        className="block cursor-pointer rounded-full"
        onClick={() => setShow(!show)}
      >
        <ProfileImage name={user.name || user.username} />
      </button>
      {show && (
        <ul className="w-[220px] z-20 bg-white absolute top-12 right-0 rounded shadow-[0px_0px_5px_1px_#e2e8f0] p-2">
          {links.map(({ label, path }) => (
            <li key={path}>
              <Link to={path} className={itemClass} onClick={() => setShow(false)}>
                {label}
              </Link>
            </li>
          ))}
          <li className="border-t border-gray-100">
            <button
              type="button"
              className={itemClass}
              onClick={() => {
                signOut();
                navigate("/");
              }}
            >
              Sign out
            </button>
          </li>
        </ul>
      )}
    </div>
  );
};

export default ProfileIcon;
