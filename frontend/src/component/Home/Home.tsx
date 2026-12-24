import useTitle from "../../hooks/useTitle";
import Footer from "./Footer/Footer";
import HeroSection from "./HeroSection/HeroSection";
import Navbar from "./Navbar/Navbar";

const Home = () => {
  useTitle();
  return (
    <div className="min-h-screen flex flex-col justify-between items-center w-full">
      <Navbar />
      <HeroSection />
      <Footer />
    </div>
  );
};

export default Home;
