import { create } from "zustand";
import type { ResolvedTheme, ThemeMode } from "@/lib/theme";

interface ThemeState {
  mode: ThemeMode;
  /** The concrete theme in effect after resolving "system". Set by the provider. */
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  setResolved: (resolved: ResolvedTheme) => void;
}

/**
 * State only — no storage access. docs/02: stores never perform I/O.
 * Reading and writing the saved choice happens in the provider through
 * `lib/themeStorage.ts`, so this store stays synchronous and testable.
 */
export const useThemeStore = create<ThemeState>((set) => ({
  mode: "system",
  resolved: "light",
  setMode: (mode) => set({ mode }),
  setResolved: (resolved) => set({ resolved }),
}));
