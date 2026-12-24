// The first letter of a name in a circle
const ProfileImage = ({ name = "", className = "w-8 h-8" }: { name?: string; className?: string }) => (
  <span
    aria-hidden="true"
    className={`${className} shrink-0 bg-purple-600 font-semibold text-white rounded-full flex justify-center items-center`}
  >
    {name.trim()[0]?.toUpperCase()}
  </span>
);

export default ProfileImage;
