import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { signIn, signUp } from "../../handlers/userApi";
import useSave from "../../hooks/useSave";
import { useAuthStore } from "../../store/authState";
import { useIsAuthStore } from "../../store/isAuthState";
import ErrorText from "../ui/ErrorText";
import NavButton from "../ui/NavButton";
import PopupDiv from "./components/PopupDiv";
import PopupHeading from "./components/PopupHeading";
import PopupInput from "./Email/PopupInput";

// The sign-in and sign-up form. It is on every page, and shows when asked for.
const AuthForm = ({ isSignin }: { isSignin: boolean }) => {
  const { openPopup, closePopup } = useAuthStore();
  const startSession = useIsAuthStore((state) => state.signIn);
  const { saving, error, save } = useSave();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    save(async () => {
      const { token, user } = isSignin
        ? await signIn(login.trim(), password)
        : await signUp({ name, username, email: login, password });
      startSession(token, user);
      closePopup();
    });
  };

  return (
    <PopupDiv label={isSignin ? "Sign in" : "Sign up"} onClose={closePopup}>
      <PopupHeading>{isSignin ? "Welcome back." : "Join Vichaar."}</PopupHeading>
      <form onSubmit={submit} className="w-full max-w-[320px]">
        {!isSignin && (
          <>
            <PopupInput label="Your name" value={name} changeValue={setName} autoComplete="name" autoFocus />
            <PopupInput
              label="Username"
              value={username}
              changeValue={setUsername}
              autoComplete="username"
              hint="3 to 30 letters, numbers, dots, dashes or underscores"
            />
          </>
        )}
        <PopupInput
          label={isSignin ? "Email or username" : "Your email"}
          type={isSignin ? "text" : "email"}
          value={login}
          changeValue={setLogin}
          autoComplete={isSignin ? "username" : "email"}
          autoFocus={isSignin}
        />
        <PopupInput
          label="Your password"
          type="password"
          value={password}
          changeValue={setPassword}
          autoComplete={isSignin ? "current-password" : "new-password"}
          minLength={isSignin ? undefined : 6}
          hint={isSignin ? undefined : "At least 6 characters"}
        />
        <ErrorText className="mt-4">{error}</ErrorText>
        <NavButton type="submit" className="mt-6 w-full" disabled={saving}>
          {saving ? "Please wait..." : isSignin ? "Sign in" : "Create account"}
        </NavButton>
      </form>

      <p className="flex gap-2 text-sm font-medium my-8">
        {isSignin ? "No account?" : "Already have an account?"}
        <button type="button" className="text-green-700 font-bold cursor-pointer" onClick={() => openPopup(!isSignin)}>
          {isSignin ? "Create one" : "Sign in"}
        </button>
      </p>
      {!isSignin && (
        <p className="text-xs opacity-80 text-center">
          By signing up, you agree to the{" "}
          <Link to="/terms" className="underline" onClick={closePopup}>Terms of Service</Link> and{" "}
          <Link to="/privacy" className="underline" onClick={closePopup}>Privacy Policy</Link>.
        </p>
      )}
    </PopupDiv>
  );
};

const AuthPopup = () => {
  const { isVisible, isSignin } = useAuthStore();
  return isVisible ? <AuthForm key={String(isSignin)} isSignin={isSignin} /> : null;
};

export default AuthPopup;
