import Footer from "../Home/Footer/Footer";
import Navbar from "../Home/Navbar/Navbar";
import ContainerDiv from "../ui/ContainerDiv";
import Heading from "../ui/Heading";
import PrivacyPolicyContent from "./PrivacyPolicyContent";

const PrivacyPolicy = () => {
  return (
    <>
      <Navbar />
      <ContainerDiv className="my-1 sm:my-2 md:my-3 lg:my-5 xl:my-8">
        <Heading className="mb-1 sm:mb-2 md:mb-3 lg:mb-5 xl:mb-8 text-[30px] sm:text-[40px] md:text-[50px] lg:text-[60px]">
          Privacy Policy
        </Heading>
        <div className="w-full lg:w-2/3">
          <PrivacyPolicyContent />
        </div>
      </ContainerDiv>
      <Footer />
    </>
  );
};

export default PrivacyPolicy;


