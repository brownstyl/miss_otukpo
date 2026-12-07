import { create } from "zustand";
import type { User } from "@/types/models";

interface AuthState {
  user: User | null;
  role: "visitor" | "contestant" | "admin";
  isDemo: boolean;
  isHydrated: boolean;
  setUser: (user: User | null) => void;
  setDemoRole: (role: "visitor" | "contestant" | "admin") => void;
  setHydrated: (isHydrated: boolean) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: "visitor",
  isDemo: false,
  isHydrated: false,
  setUser: (user) => set({ user, role: user?.role ?? "visitor" }),
  setDemoRole: (role) => set({ role, isDemo: true, isHydrated: true }),
  setHydrated: (isHydrated) => set({ isHydrated }),
  clear: () => set({ user: null, role: "visitor", isDemo: false }),
}));
