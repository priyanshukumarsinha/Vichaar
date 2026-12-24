import { CiHeart } from "react-icons/ci";
import { VscHeartFilled } from "react-icons/vsc";

interface LikeProps {
  likeCount: number;
  isLiked?: boolean;
  onLike?: () => void; // without it, the count is shown but cannot be clicked
}

const Like = ({ likeCount, isLiked = false, onLike }: LikeProps) => {
  return (
    <button
      type="button"
      className={`flex gap-1 items-center opacity-80 hover:opacity-100 ${
        onLike ? "cursor-pointer" : "cursor-[inherit]"
      }`}
      onClick={onLike}
      aria-label={isLiked ? "Unlike" : "Like"}
      aria-pressed={isLiked}
      disabled={!onLike}
    >
      {isLiked ? (
        <VscHeartFilled className="text-red-500 text-lg" />
      ) : (
        <CiHeart className="text-gray-500 text-lg" />
      )}
      <span className="text-gray-500 text-sm">{likeCount}</span>
    </button>
  );
};

export default Like;
