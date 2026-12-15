import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import type { LeaderboardRow } from "@/types/views";

interface PollState {
  choice: string | null;
  counts: Record<string, number>;
}

function storageKey(editionId: string): string {
  return `miss-otukpo:poll:${editionId}`;
}

function initialCounts(options: LeaderboardRow[]): Record<string, number> {
  return Object.fromEntries(options.map((row, index) => [row.contestantId, 18 - index * 3]));
}

function readPoll(editionId: string, options: LeaderboardRow[]): PollState {
  try {
    const raw = window.sessionStorage.getItem(storageKey(editionId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PollState>;
      if (parsed.choice !== undefined && parsed.counts) {
        return { choice: parsed.choice ?? null, counts: parsed.counts };
      }
    }
  } catch {
    /* session storage can be unavailable in private or preview contexts */
  }
  return { choice: null, counts: initialCounts(options) };
}

export function HomePoll({ editionId, options }: { editionId: string; options: LeaderboardRow[] }) {
  const [state, setState] = useState<PollState>(() => readPoll(editionId, options));

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey(editionId), JSON.stringify(state));
    } catch {
      /* ignored */
    }
  }, [editionId, state]);

  if (options.length < 2) return null;

  const total = Object.values(state.counts).reduce((sum, value) => sum + value, 0) || 1;
  const vote = (contestantId: string) => {
    if (state.choice) return;
    setState((current) => ({
      choice: contestantId,
      counts: {
        ...current.counts,
        [contestantId]: (current.counts[contestantId] ?? 0) + 1,
      },
    }));
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-heading-md text-ink-900">Who will you pick?</h2>
          <p className="mt-1 text-caption text-ink-600">
            A casual poll. It is not an official vote and does not count toward the edition.
          </p>
        </div>
        <Badge variant="outline">Poll only</Badge>
      </div>

      <div className="mt-4 flex flex-col gap-2" role="group" aria-label="Home poll">
        {options.map((row) => {
          const count = state.counts[row.contestantId] ?? 0;
          const percent = Math.round((count / total) * 100);
          const selected = state.choice === row.contestantId;
          return (
            <button
              key={row.contestantId}
              type="button"
              disabled={state.choice !== null}
              aria-pressed={selected}
              onClick={() => vote(row.contestantId)}
              className={cn(
                "relative overflow-hidden rounded-control border px-3 py-2.5 text-left transition",
                selected
                  ? "border-gold-500 bg-gold-300/30"
                  : "border-line bg-white hover:border-gold-500",
                state.choice && !selected && "opacity-80",
              )}
            >
              {state.choice ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-accent-soft"
                  style={{ width: `${percent}%` }}
                />
              ) : null}
              <span className="relative flex items-center justify-between gap-3">
                <span className="text-body font-semibold text-ink-900">{row.displayName}</span>
                {state.choice ? (
                  <span className="text-caption font-semibold tabular-nums text-ink-600">
                    {percent}%
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {state.choice ? (
        <p className="mt-3 text-caption text-ink-600">
          Results are illustrative sample data, not official vote counts.
        </p>
      ) : null}
    </Card>
  );
}
