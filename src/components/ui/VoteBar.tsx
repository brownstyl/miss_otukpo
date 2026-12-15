import { cn } from "@/lib/cn";

interface VoteBarProps {
  votes: number;
  maxVotes: number;
  threshold?: number;
  label?: string;
  className?: string;
}

export function VoteBar({ votes, maxVotes, threshold, label, className }: VoteBarProps) {
  const safeMax = Math.max(1, maxVotes);
  const percent = Math.min(100, Math.max(0, (votes / safeMax) * 100));
  const thresholdPercent =
    threshold === undefined ? null : Math.min(100, Math.max(0, (threshold / safeMax) * 100));

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        {label ? <span className="text-caption font-semibold text-ink-600">{label}</span> : null}
        <span className="text-caption font-semibold tabular-nums text-ink-900">
          {votes.toLocaleString("en-NG")} votes
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label ?? "Votes"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={votes}
        className="relative h-2.5 w-full overflow-hidden rounded-full bg-ivory-100"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-forest-700 to-gold-500 transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
        {thresholdPercent !== null ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 w-0.5 bg-danger-ink"
            style={{ left: `${thresholdPercent}%` }}
          />
        ) : null}
      </div>
      {threshold !== undefined ? (
        <p className="text-[0.7rem] text-ink-400">
          Threshold: {threshold.toLocaleString("en-NG")} valid votes
        </p>
      ) : null}
    </div>
  );
}
