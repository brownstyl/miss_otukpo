export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "miss-otukpo:theme";
// Stored as a plain string ("light" | "dark"; absent means "system").
// Persistence lives in lib/themeStorage.ts, not in the store, so the store
// performs no I/O (docs/02). index.html reads the same key before first paint.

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

/**
 * The one pure decision: stored choice + system preference -> concrete theme.
 * A first visit has no stored choice, so it follows the system; an explicit
 * choice always wins; a corrupt or unknown value behaves like no choice.
 */
export function resolveTheme(mode: ThemeMode, prefersDark: boolean): ResolvedTheme {
  if (mode === "system") return prefersDark ? "dark" : "light";
  return mode;
}

/**
 * Applies the resolved theme as `data-theme` on <html>. The attribute is what
 * Tailwind's selector dark mode keys off; `color-scheme` follows from the
 * token blocks in styles/tokens.css so native controls match.
 */
export function applyThemeAttribute(resolved: ResolvedTheme): void {
  const root = document.documentElement;
  root.dataset.theme = resolved;
}

/** Keep the mobile browser bar in step with the active theme. */
export function syncThemeColorMeta(resolved: ResolvedTheme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) return;
  const fallback = resolved === "dark" ? "9 18 15" : "11 61 46";
  const channels =
    getComputedStyle(document.documentElement).getPropertyValue("--meta-bar").trim() || fallback;
  meta.content = `rgb(${channels})`;
}
