import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";

interface ThemeToggleProps {
  /** The theme currently in effect, after resolving "system". */
  resolved: "light" | "dark";
  onToggle: () => void;
  className?: string;
}

/**
 * Binary light/dark switch: Sun when light, Moon when dark, with `aria-pressed`
 * reflecting whether dark mode is active. Choosing here sets an explicit theme;
 * a first visit with no choice follows the system until this is pressed.
 */
export function ThemeToggle({ resolved, onToggle, className }: ThemeToggleProps) {
  const isDark = resolved === "dark";
  const Icon = isDark ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Dark theme (on). Switch to light theme." : "Light theme. Switch to dark theme."}
      title={isDark ? "Dark theme" : "Light theme"}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-control border border-border bg-surface-raised text-content transition-colors hover:border-gold-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
        className,
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
