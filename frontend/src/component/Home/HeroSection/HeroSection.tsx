import { useNavigate } from "react-router-dom";
import NavButton from "../../ui/NavButton";
import HeroBranding from "./components/HeroBranding";
import LatestPosts from "./components/LatestPosts";

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <section className="w-full grow flex flex-col lg:flex-row lg:items-center justify-between gap-14 px-5 sm:px-14 md:px-18 lg:px-26 py-14">
      <div>
        <HeroBranding />
        <NavButton
          onClick={() => navigate("/explore")}
          className="bg-green-700 lg:bg-black px-7 text-md lg:text-xl"
        >
          Start Reading
        </NavButton>
      </div>
      <LatestPosts />
    </section>
  );
};

export default HeroSection;
