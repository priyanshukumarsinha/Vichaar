import { create } from "zustand";
import { forget, readStored, store } from "../handlers/storage";

export interface User {
  name?: string;
  email?: string;
  id?: string;
  username?: string;
  bio?: string | null;
  pronouns?: string | null;
}

interface IsAuthState {
  isAuth: boolean;
  user: User;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  setUser: (user: User) => void;
}

// The token is stored as plain text, as earlier versions did
export const getToken = () => {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
};

const savedUser = getToken() ? readStored<User>("user") : null;

export const useIsAuthStore = create<IsAuthState>((set) => ({
  isAuth: !!savedUser?.id,
  user: savedUser ?? {},
  signIn: (token, user) => {
    try {
      localStorage.setItem("token", token);
    } catch {
      // the person stays signed in until the page is closed
    }
    store("user", user);
    set({ isAuth: true, user });
  },
  signOut: () => {
    forget("token");
    forget("user");
    set({ isAuth: false, user: {} });
  },
  setUser: (user) => {
    store("user", user);
    set({ user });
  },
}));
