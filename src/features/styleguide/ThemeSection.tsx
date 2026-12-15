import { Monitor, Moon, Sun } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { THEME_LABELS, THEME_ORDER, nextThemeMode } from "@/lib/theme";
import { useThemeStore } from "@/store/themeStore";
import { cn } from "@/lib/cn";

const icons = { light: Sun, dark: Moon, system: Monitor } as const;

export function ThemeSection() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <section aria-labelledby="theme-heading">
      <h2 id="theme-heading" className="text-display-lg">
        Colour theme
      </h2>
      <p className="mt-2 max-w-2xl text-body text-ink-600">
        Light, dark, and system themes. The choice persists per browser and the header control cycles
        Light → Dark → System. Brand surfaces stay forest and gold in both themes; semantic
        surfaces and text flip.
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-card border border-line bg-white p-6">
          <p className="text-label font-semibold uppercase tracking-[0.12em] text-accent">
            Active mode
          </p>
          <div
            role="radiogroup"
            aria-label="Colour theme"
            className="mt-3 flex flex-wrap gap-2"
          >
            {THEME_ORDER.map((option) => {
              const Icon = icons[option];
              const isSelected = option === mode;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setMode(option)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    isSelected
                      ? "border-gold-500 bg-gold-500/15 text-ink-900"
                      : "border-line text-ink-600 hover:border-gold-500",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {THEME_LABELS[option]}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-caption text-ink-600">
            Current: <span className="font-semibold text-ink-900">{THEME_LABELS[mode]}</span>. In system
            mode the page follows the operating system setting live.
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-card border border-line bg-ivory-100 p-6">
          <div>
            <p className="text-label font-semibold uppercase tracking-[0.12em] text-accent">
              Header control
            </p>
            <p className="mt-3 text-body text-ink-600">
              The single compact control cycles modes. Its accessible name announces the next mode.
            </p>
          </div>
          <div className="mt-4">
            <ThemeToggle mode={mode} onCycle={() => setMode(nextThemeMode(mode))} />
          </div>
        </div>
      </div>
    </section>
  );
}
