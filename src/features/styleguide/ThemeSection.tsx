import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { THEME_LABELS } from "@/lib/theme";
import { useThemeStore } from "@/store/themeStore";

export function ThemeSection() {
  const resolved = useThemeStore((state) => state.resolved);
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);

  return (
    <section aria-labelledby="theme-heading">
      <h2 id="theme-heading" className="text-display-lg text-content">
        Colour theme
      </h2>
      <p className="mt-2 max-w-2xl text-body text-content-muted">
        Light and dark themes. A first visit follows the operating system; an explicit choice is
        remembered and wins over later system changes. Brand surfaces stay forest and gold in both
        themes; semantic surfaces and text flip.
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-card border border-border bg-surface-raised p-6">
          <p className="text-label font-semibold uppercase tracking-[0.12em] text-accent">
            Active theme
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["light", "dark"] as const).map((option) => {
              const isSelected = option === resolved;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setMode(option)}
                  className={
                    isSelected
                      ? "inline-flex items-center gap-2 rounded-full border border-gold-500 bg-gold-500/15 px-4 py-2 text-sm font-semibold text-content"
                      : "inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-content-muted hover:border-gold-500"
                  }
                >
                  {THEME_LABELS[option]}
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={mode === "system"}
              onClick={() => setMode("system")}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-content-muted hover:border-gold-500"
            >
              Follow system
            </button>
          </div>
          <p className="mt-4 text-caption text-content-muted">
            Current: <span className="font-semibold text-content">{THEME_LABELS[resolved]}</span>.
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-card border border-border bg-surface-sunken p-6">
          <div>
            <p className="text-label font-semibold uppercase tracking-[0.12em] text-accent">
              Header and mobile controls
            </p>
            <p className="mt-3 text-body text-content-muted">
              A Sun/Moon button with <code>aria-pressed</code>, in the header and the mobile menu.
            </p>
          </div>
          <div className="mt-4">
            <ThemeToggle
              resolved={resolved}
              onToggle={() => setMode(resolved === "dark" ? "light" : "dark")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
