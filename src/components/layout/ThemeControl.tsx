import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { nextThemeMode } from "@/lib/theme";
import { useThemeStore } from "@/store/themeStore";

/** Wires the header theme control to the persisted theme store. */
export function ThemeControl({ className }: { className?: string }) {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <ThemeToggle
      mode={mode}
      onCycle={() => setMode(nextThemeMode(mode))}
      className={className}
    />
  );
}
