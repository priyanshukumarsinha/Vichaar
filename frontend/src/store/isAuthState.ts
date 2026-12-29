import { create } from "zustand";
import authHandler from "../handlers/authHandler";
const user: User|null = authHandler();

export interface User {
    name: string;
    email: string;
    id: string;
    username?: string;
    bio ?: string;
    pronouns ?: string;
}

interface isAuthState {
    isAuth: boolean;
    user: User|null;
    setIsAuth: (isAuth: boolean) => void;
    setUser: (user: User|null) => void;
}

export const useIsAuthStore = create<isAuthState>((set) => ({
    isAuth: user !== null,
    user: user,
    setIsAuth: (isAuth: boolean) => set({ isAuth }),
    setUser: (user: User|null) => set({ user })
}));