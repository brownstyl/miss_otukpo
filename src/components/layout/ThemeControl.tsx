import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useThemeStore } from "@/store/themeStore";

/**
 * Wires the theme control to the store. Pressing it commits an explicit choice
 * for the current resolved theme, which is what makes the remembered
 * preference win over later OS changes.
 */
export function ThemeControl({ className }: { className?: string }) {
  const resolved = useThemeStore((state) => state.resolved);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <ThemeToggle
      resolved={resolved}
      onToggle={() => setMode(resolved === "dark" ? "light" : "dark")}
      className={className}
    />
  );
}
