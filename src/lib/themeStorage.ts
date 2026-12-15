import { THEME_STORAGE_KEY, type ThemeMode } from "@/lib/theme";

/**
 * Theme persistence lives here, not in the store: docs/02 requires that stores
 * never perform I/O. The provider calls these helpers; the store holds state.
 * The same key is read by the inline pre-paint script in index.html.
 */
export function readStoredThemeMode(): ThemeMode {
  try {
    const raw = globalThis.localStorage?.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark") return raw;
    return "system";
  } catch {
    return "system";
  }
}

export function writeStoredThemeMode(mode: ThemeMode): void {
  try {
    if (mode === "system") {
      globalThis.localStorage?.removeItem(THEME_STORAGE_KEY);
      return;
    }
    globalThis.localStorage?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* private mode or blocked storage: the theme still applies for this view */
  }
}
