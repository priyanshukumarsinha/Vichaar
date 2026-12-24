import { create } from "zustand";

interface AuthPopupState {
  isVisible: boolean;
  isSignin: boolean; // sign in, or make an account
  openPopup: (isSignin: boolean) => void;
  closePopup: () => void;
}

export const useAuthStore = create<AuthPopupState>((set) => ({
  isVisible: false,
  isSignin: true,
  openPopup: (isSignin) => set({ isVisible: true, isSignin }),
  closePopup: () => set({ isVisible: false }),
}));
