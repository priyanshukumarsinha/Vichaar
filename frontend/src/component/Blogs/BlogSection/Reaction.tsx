import Like from "./Like";
import { IoChatbubbleOutline } from "react-icons/io5";

export interface ReactionProps {
  likeCount: number;
  commentCount?: number;
  isLiked?: boolean;
  onLike?: () => void;
}

const Reaction = ({ likeCount, commentCount, isLiked, onLike }: ReactionProps) => {
  return (
    <div className="flex gap-5 items-center">
      <Like likeCount={likeCount} isLiked={isLiked} onLike={onLike} />
      <span className="flex gap-1 items-center text-gray-500 text-sm opacity-80">
        <IoChatbubbleOutline />
        {commentCount}
      </span>
    </div>
  );
};

export default Reaction;
