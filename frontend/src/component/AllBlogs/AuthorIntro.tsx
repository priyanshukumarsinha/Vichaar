import { Link } from "react-router-dom";
import ProfileImage from "../ui/ProfileImage";

const AuthorIntro = ({ name, username }: { name: string; username?: string }) => {
  const author = (
    <>
      <ProfileImage name={name} className="w-6 h-6 text-xs" />
      <span className="text-xs font-medium">{name}</span>
    </>
  );
  return username ? (
    <Link to={`/u/${encodeURIComponent(username)}`} className="inline-flex gap-2 items-center hover:underline">
      {author}
    </Link>
  ) : (
    <span className="inline-flex gap-2 items-center">{author}</span>
  );
};

export default AuthorIntro;
