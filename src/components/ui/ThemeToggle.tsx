import { Monitor, Moon, Sun } from "lucide-react";
import { nextThemeMode, themeLabel, type ThemeMode } from "@/lib/theme";
import { cn } from "@/lib/cn";

const icons = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const;

interface ThemeToggleProps {
  mode: ThemeMode;
  onCycle: () => void;
  className?: string;
}

/**
 * Presentational theme control: each press advances Light → Dark → System.
 * The next state is announced in the accessible name so the cycle is
 * discoverable without a menu. State lives in the layout wrapper.
 */
export function ThemeToggle({ mode, onCycle, className }: ThemeToggleProps) {
  const Icon = icons[mode];
  const upcoming = themeLabel(nextThemeMode(mode));

  return (
    <button
      type="button"
      onClick={onCycle}
      aria-label={`Colour theme: ${themeLabel(mode)}. Switch to ${upcoming}.`}
      title={`Theme: ${themeLabel(mode)} — click for ${upcoming}`}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-control border border-line bg-white px-3 text-ink-900 transition-colors hover:border-gold-500",
        className,
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="text-xs font-semibold max-sm:sr-only">
        <span aria-live="polite">{themeLabel(mode)}</span>
      </span>
    </button>
  );
}
