import { create } from "zustand";
import type { ThemeMode } from "@/lib/theme";

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

/**
 * State only — no storage access. docs/02: stores never perform I/O.
 * Reading and writing the saved choice happens in the provider through
 * `lib/themeStorage.ts`, so this store stays synchronous and testable.
 */
export const useThemeStore = create<ThemeState>((set) => ({
  mode: "system",
  setMode: (mode) => set({ mode }),
}));
