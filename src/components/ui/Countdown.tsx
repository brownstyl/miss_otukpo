import { useEffect, useState } from "react";
import { countdownParts } from "@/lib/dates";
import { cn } from "@/lib/cn";

interface CountdownProps {
  target: string;
  label?: string;
  compact?: boolean;
  tone?: "default" | "dark";
  className?: string;
}

const UNITS = ["Days", "Hours", "Minutes", "Seconds"] as const;

export function Countdown({ target, label, compact = false, tone = "default", className }: CountdownProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1_000);
    return () => window.clearInterval(timer);
  }, [target]);

  const parts = countdownParts(target, now);
  const values = [parts.days, parts.hours, parts.minutes, parts.seconds];

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label ? (
        <p
          className={cn(
            "text-label font-semibold uppercase tracking-[0.12em]",
            tone === "dark" ? "text-gold-300" : "text-accent",
          )}
        >
          {label}
        </p>
      ) : null}
      <p className="sr-only" aria-live="off">
        {parts.isPast
          ? "This milestone has been reached."
          : `${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes and ${parts.seconds} seconds remaining.`}
      </p>
      {parts.isPast ? (
        <p className={cn("text-body font-semibold", tone === "dark" ? "text-on-brand" : "text-ink-900")}>
          Milestone reached
        </p>
      ) : (
        <div
          aria-hidden="true"
          className={cn("grid grid-cols-4 gap-2", compact ? "max-w-sm" : "max-w-md")}
        >
          {UNITS.map((unit, index) => (
            <div
              key={unit}
              className={cn(
                "rounded-control border px-2 py-2 text-center",
                tone === "dark"
                  ? "border-on-brand/20 bg-forest-950/50 backdrop-blur"
                  : "border-line bg-white shadow-soft",
              )}
            >
              <p
                className={cn(
                  "font-display text-xl font-semibold tabular-nums sm:text-2xl",
                  tone === "dark" ? "text-on-brand" : "text-ink-900",
                )}
              >
                {String(values[index] ?? 0).padStart(2, "0")}
              </p>
              <p
                className={cn(
                  "mt-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em]",
                  tone === "dark" ? "text-gold-300/80" : "text-ink-400",
                )}
              >
                {unit}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
