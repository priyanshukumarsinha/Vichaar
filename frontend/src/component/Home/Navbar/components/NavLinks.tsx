import { Link } from "react-router-dom";
import { REPOSITORY_URL } from "../../../../constant";
import { useAuthStore } from "../../../../store/authState";
import { useIsAuthStore } from "../../../../store/isAuthState";
import ProfileIcon from "../../../Blogs/Navbar/ProfileIcon";
import NavButton from "../../../ui/NavButton";

const NavLinks = () => {
  const openPopup = useAuthStore((state) => state.openPopup);
  const isAuth = useIsAuthStore((state) => state.isAuth);

  return (
    <nav className="flex gap-5 sm:gap-10 text-sm font-medium items-center">
      <Link to="/about" className="hidden md:block">Our Story</Link>
      <a href={REPOSITORY_URL} className="hidden md:block">GitHub</a>
      {isAuth ? (
        <ProfileIcon />
      ) : (
        <>
          <button type="button" className="cursor-pointer" onClick={() => openPopup(true)}>Sign in</button>
          <NavButton onClick={() => openPopup(false)}>Get Started</NavButton>
        </>
      )}
    </nav>
  );
};

export default NavLinks;
