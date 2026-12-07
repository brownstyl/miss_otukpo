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
            tone === "dark" ? "text-gold-300" : "text-forest-800",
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
        <p className="text-body font-semibold text-ink-900">Milestone reached</p>
      ) : (
        <div
          aria-hidden="true"
          className={cn("grid grid-cols-4 gap-2", compact ? "max-w-sm" : "max-w-md")}
        >
          {UNITS.map((unit, index) => (
            <div
              key={unit}
              className="rounded-control border border-line bg-white px-2 py-2 text-center shadow-soft"
            >
              <p className="font-display text-xl font-semibold tabular-nums text-ink-900 sm:text-2xl">
                {String(values[index] ?? 0).padStart(2, "0")}
              </p>
              <p className="mt-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-ink-400">
                {unit}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
