import { Card } from "@/components/ui/Card";
import { formatNumber } from "@/lib/format";

export function VoteIntegrityPanel({
  validVotes,
  invalidVotes,
}: {
  validVotes: number;
  invalidVotes: number;
}) {
  const total = validVotes + invalidVotes;
  const validPercent = total === 0 ? 0 : (validVotes / total) * 100;
  const invalidPercent = total === 0 ? 0 : (invalidVotes / total) * 100;
  const circumference = 2 * Math.PI * 44;
  const validArc = (circumference * validPercent) / 100;
  const invalidArc = (circumference * invalidPercent) / 100;

  return (
    <Card className="h-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
            Vote records
          </p>
          <h2 className="mt-1 text-heading-md text-ink-900">Vote integrity</h2>
        </div>
        <span className="rounded-full bg-ivory-100 px-3 py-1 text-caption font-semibold tabular-nums text-ink-600">
          {formatNumber(total)} total
        </span>
      </div>

      <p className="mt-2 text-caption text-ink-600">
        Invalidated records remain in the audit trail and are excluded from results.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div
          role="img"
          aria-label={`Vote record breakdown: ${formatNumber(validVotes)} valid votes and ${formatNumber(invalidVotes)} invalid votes.`}
          className="relative mx-auto grid h-32 w-32 place-items-center"
        >
          <svg aria-hidden="true" viewBox="0 0 112 112" className="h-full w-full -rotate-90">
            <circle
              cx="56"
              cy="56"
              r="44"
              fill="none"
              stroke="rgb(var(--color-ivory-100))"
              strokeWidth="10"
            />
            {validArc > 0 ? (
              <circle
                cx="56"
                cy="56"
                r="44"
                fill="none"
                stroke="rgb(var(--color-green-700))"
                strokeWidth="10"
                strokeDasharray={`${validArc} ${circumference - validArc}`}
              />
            ) : null}
            {invalidArc > 0 ? (
              <circle
                cx="56"
                cy="56"
                r="44"
                fill="none"
                stroke="rgb(var(--color-danger-600))"
                strokeWidth="10"
                strokeDasharray={`${invalidArc} ${circumference - invalidArc}`}
                strokeDashoffset={-validArc}
              />
            ) : null}
          </svg>
          <div aria-hidden="true" className="absolute text-center">
            <p className="font-display text-2xl font-semibold tabular-nums text-ink-900">
              {formatNumber(total)}
            </p>
            <p className="text-[0.7rem] text-ink-600">total votes</p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3">
          <div className="rounded-control bg-forest-100/70 p-3">
            <dt className="flex items-center gap-2 text-caption font-medium text-ink-600">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-forest-700" />
              Valid votes
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-ink-900">
              {formatNumber(validVotes)}
            </dd>
            <p className="text-[0.7rem] text-ink-600">{validPercent.toFixed(1)}% of records</p>
          </div>
          <div className="rounded-control bg-danger/5 p-3">
            <dt className="flex items-center gap-2 text-caption font-medium text-ink-600">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-danger" />
              Invalid votes
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-ink-900">
              {formatNumber(invalidVotes)}
            </dd>
            <p className="text-[0.7rem] text-ink-600">{invalidPercent.toFixed(1)}% of records</p>
          </div>
        </dl>
      </div>

      {total === 0 ? (
        <p className="mt-3 text-caption text-ink-600">No votes recorded yet.</p>
      ) : null}
    </Card>
  );
}
