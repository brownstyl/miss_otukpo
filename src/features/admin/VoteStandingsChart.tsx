import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { formatNumber } from "@/lib/format";
import type { LeaderboardRow } from "@/types/views";

const TICK_POSITIONS = [0, 0.25, 0.5, 0.75, 1];

export function VoteStandingsChart({
  rows,
  threshold,
}: {
  rows: LeaderboardRow[];
  threshold: number;
}) {
  const topRows = rows.slice(0, 5);
  const chartMax = Math.max(1, threshold, ...topRows.map((row) => row.votes));
  const thresholdPosition = Math.min(100, Math.max(0, (threshold / chartMax) * 100));

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
            Voting performance
          </p>
          <h2 className="mt-1 text-heading-md text-ink-900">Votes by finalist</h2>
          <p className="mt-1 text-caption text-ink-600">
            Top five · valid votes only · threshold {formatNumber(threshold)}
          </p>
        </div>
        <Link
          to="/admin/voting"
          className="text-caption font-semibold text-forest-800 hover:text-forest-900"
        >
          View full leaderboard
        </Link>
      </div>

      {topRows.length === 0 ? (
        <p className="mt-5 rounded-control bg-ivory-100 p-4 text-caption text-ink-600">
          No eligible finalists are available to chart yet.
        </p>
      ) : (
        <>
          <ol
            aria-label="Top finalist vote totals"
            className="mt-6 flex flex-col gap-5"
          >
            {topRows.map((row) => {
              const width = Math.min(100, Math.max(0, (row.votes / chartMax) * 100));
              const isLeader = row.rank === 1;

              return (
                <li key={row.contestantId}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-caption font-bold ${
                          isLeader
                            ? "bg-gold-500 text-ink-900"
                            : "bg-ivory-100 text-ink-600"
                        }`}
                      >
                        {row.rank}
                      </span>
                      <span className="truncate text-caption font-semibold text-ink-900">
                        {row.displayName}
                      </span>
                      {isLeader ? (
                        <span className="hidden rounded-full bg-gold-500/15 px-2 py-0.5 text-[0.7rem] font-semibold text-ink-900 sm:inline">
                          Leader
                        </span>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-caption font-semibold tabular-nums text-ink-900">
                      {formatNumber(row.votes)}
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${row.displayName}, rank ${row.rank}, valid votes`}
                    aria-valuemin={0}
                    aria-valuemax={chartMax}
                    aria-valuenow={row.votes}
                    aria-valuetext={`${formatNumber(row.votes)} valid votes`}
                    className="relative h-4 overflow-hidden rounded-full bg-ivory-100"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 grid grid-cols-4"
                    >
                      <span className="border-r border-line/80" />
                      <span className="border-r border-line/80" />
                      <span className="border-r border-line/80" />
                      <span className="border-r border-line/80" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 z-10 border-l-2 border-dashed border-danger"
                      style={{ left: `${thresholdPosition}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 z-0 rounded-full bg-gradient-to-r ${
                        isLeader
                          ? "from-gold-600 to-gold-300"
                          : "from-forest-800 to-forest-700"
                      } transition-[width] duration-500 motion-reduce:transition-none`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>

          <div
            aria-hidden="true"
            className="mt-2 flex justify-between text-[0.7rem] tabular-nums text-ink-400"
          >
            {TICK_POSITIONS.map((position) => (
              <span key={position}>
                {formatNumber(Math.round(chartMax * position))}
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[0.7rem] text-ink-600">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-2 w-5 rounded-full bg-gradient-to-r from-forest-800 to-forest-700" />
              Valid votes
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-3 border-l-2 border-dashed border-danger" />
              Minimum threshold
            </span>
            <span className="ml-auto font-medium tabular-nums">
              {topRows.length} of {formatNumber(rows.length)} finalists
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
