import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  applyThemeAttribute,
  resolveTheme,
  syncThemeColorMeta,
  systemPrefersDark,
} from "@/lib/theme";
import { readStoredThemeMode, writeStoredThemeMode } from "@/lib/themeStorage";
import { useThemeStore } from "@/store/themeStore";

/**
 * Owns the I/O around the theme so the store can stay pure:
 * - hydrates the saved choice once on mount,
 * - writes it back whenever the choice changes,
 * - applies the `data-theme` attribute and follows OS changes while "system"
 *   is active (no explicit choice).
 * The first paint is already themed by the inline script in index.html.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const setResolved = useThemeStore((state) => state.setResolved);
  const [prefersDark, setPrefersDark] = useState(systemPrefersDark);
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    setMode(readStoredThemeMode());
  }, [setMode]);

  useEffect(() => {
    if (!hydrated.current) return;
    writeStoredThemeMode(mode);
  }, [mode]);

  useEffect(() => {
    let media: MediaQueryList;
    try {
      media = window.matchMedia("(prefers-color-scheme: dark)");
    } catch {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    setPrefersDark(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const resolved = resolveTheme(mode, prefersDark);

  useEffect(() => {
    applyThemeAttribute(resolved);
    syncThemeColorMeta(resolved);
    setResolved(resolved);
  }, [resolved, setResolved]);

  return <>{children}</>;
}
