import { Link } from "react-router-dom";
import footerNavLinks from "../../../../data/footerNavLinks.json";

const FooterNavLinks = () => {
  return (
    <ul className="flex gap-10 justify-center items-center w-full text-xs font-medium py-5">
      {footerNavLinks.map((link) => (
        <li key={link.label}>
          <Link to={link.path} className="opacity-70 hover:opacity-100">{link.label}</Link>
        </li>
      ))}
    </ul>
  );
};

export default FooterNavLinks;
