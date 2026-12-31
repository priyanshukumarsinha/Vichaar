import PopupDiv from "./components/PopupDiv";
import PopupHeading from "./components/PopupHeading";
import PopupBottom from "./components/PopupBottom";
import PopupAlternate from "./components/PopupAlternate";
import PopupClose from "./components/PopupClose";
import AuthButtonList from "./components/AuthButtonList";
import { Link } from "react-router-dom";

const SigninPopup = ({
  fn,
  closePopup,
  openSigninWithEmail
}: {
  fn: () => void;
  closePopup: () => void;
  openSigninWithEmail: () => void;
}) => {
  return (
    <PopupDiv>
      <PopupHeading>Welcome back.</PopupHeading>
      <PopupClose fn={closePopup} /> {/* Close popup on click */}
      <AuthButtonList action="Sign in" fn={openSigninWithEmail}/>
      <PopupAlternate message="No Account?" linkText="Create one" fn={fn} />
      <PopupBottom>
        <p className="pb-10">Forgot email or trouble signing in? Get help.</p>
        <p>
          Click “Sign in” to agree to Vichaar’s <Link to={'/terms'}> Terms of Service </Link> and acknowledge
          that Vichaar's <Link to={'/privacy'}>Privacy Policy</Link> applies to you.
        </p>
      </PopupBottom>
    </PopupDiv>
  );
};

export default SigninPopup;
