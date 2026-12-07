import { create } from "zustand";
import type { User } from "@/types/models";

interface AuthState {
  user: User | null;
  role: "visitor" | "contestant" | "admin";
  isDemo: boolean;
  setUser: (user: User | null) => void;
  setDemoRole: (role: "visitor" | "contestant" | "admin") => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: "visitor",
  isDemo: false,
  setUser: (user) => set({ user, role: user?.role ?? "visitor" }),
  setDemoRole: (role) => set({ role, isDemo: true }),
  clear: () => set({ user: null, role: "visitor", isDemo: false }),
}));
