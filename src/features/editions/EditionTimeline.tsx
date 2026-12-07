import { Check, Circle } from "lucide-react";
import { editionMilestones, nextMilestone } from "@/lib/dates";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Edition } from "@/types/models";

export function EditionTimeline({ edition }: { edition: Edition }) {
  const milestones = editionMilestones(edition);
  const next = nextMilestone(edition);
  const now = Date.now();

  return (
    <ol className="space-y-0">
      {milestones.map((milestone, index) => {
        const isComplete = Date.parse(milestone.at) < now;
        const isCurrent = next?.key === milestone.key;
        const isLast = index === milestones.length - 1;
        return (
          <li key={milestone.key} className="relative flex gap-4 pb-8 last:pb-0">
            {!isLast ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-[0.6875rem] top-7 h-[calc(100%-1.5rem)] w-0.5",
                  isComplete ? "bg-forest-700" : "bg-line",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                isComplete
                  ? "border-forest-700 bg-forest-700 text-ivory-50"
                  : isCurrent
                    ? "border-gold-500 bg-gold-500 text-ink-900"
                    : "border-line bg-white text-ink-400",
              )}
            >
              {isComplete ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Circle className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-body font-semibold text-ink-900">{milestone.label}</p>
              <p className="text-caption text-ink-600">{formatDate(milestone.at)}</p>
              <p className="mt-0.5 text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
                {isComplete ? "Completed" : isCurrent ? "Next milestone" : "Upcoming"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
