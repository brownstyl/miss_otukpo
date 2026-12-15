export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "miss-otukpo:theme";
// Stored as a plain string ("light" | "dark"; absent means "system").
// Persistence lives in lib/themeStorage.ts, not in the store, so the store
// performs no I/O (docs/02). index.html reads the same key before first paint.

/** Cycle order matches the order the toggle button walks through. */
export const THEME_ORDER: readonly ThemeMode[] = ["light", "dark", "system"];

export const THEME_LABELS: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export function systemPrefersDark(): boolean {
  try {
    return globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  } catch {
    return false;
  }
}

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
  if (mode === "system") return prefersDark ? "dark" : "light";
  return mode;
}

export function themeLabel(mode: ThemeMode): string {
  return THEME_LABELS[mode];
}

/** One press moves Light → Dark → System → Light. */
export function nextThemeMode(mode: ThemeMode): ThemeMode {
  const index = THEME_ORDER.indexOf(mode);
  const next = THEME_ORDER[(index + 1) % THEME_ORDER.length];
  return next ?? "system";
}

export function applyThemeClass(resolved: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
}

/** Keep the mobile browser bar in step with the active theme. */
export function syncThemeColorMeta(resolved: ResolvedTheme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) return;
  const fallback = resolved === "dark" ? "9 18 15" : "11 61 46";
  const channels =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--color-meta-bar")
      .trim() || fallback;
  meta.content = `rgb(${channels})`;
}
