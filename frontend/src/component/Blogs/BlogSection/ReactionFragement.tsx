import Reaction, { ReactionProps } from "./Reaction";
import OtherOptions from "./OtherOptions";

const ReactionFragement = ({
  isBookMarked,
  className = "",
  ...reaction
}: ReactionProps & {
  isBookMarked: boolean;
  className?: string;
}) => {
  return (
    <div className={`w-full justify-between flex py-2 border-b-1 border-gray-100 ${className}`}>
      <Reaction {...reaction} />
      <OtherOptions isBookMarked={isBookMarked ?? false} />
    </div>
  );
};

export default ReactionFragement;
