import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { AdminRegistrationRow } from "@/types/views";
import type { AdminDrawOutcome } from "@/features/admin/drawTypes";

export function DrawResultSummary({
  rows,
  outcome,
}: {
  rows: AdminRegistrationRow[];
  outcome: AdminDrawOutcome;
}) {
  const nameById = new Map(
    rows.map((row) => [row.registration.id, row.profile?.displayName ?? "Contestant"]),
  );
  const selected = outcome.result.selectedIds.map(
    (id, index) => `${index + 1}. ${nameById.get(id) ?? id}`,
  );

  return (
    <Card variant="muted" className="mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-heading-md text-ink-900">Draw result</h3>
        <Badge variant="success" dot>
          {outcome.result.drawNeeded ? "Seed revealed" : "No shuffle needed"}
        </Badge>
      </div>
      <p className="mt-2 text-body text-ink-600">
        {outcome.result.selectedIds.length} finalists selected · {outcome.refundsCreated} mock
        refunds created · draw number {outcome.result.drawNeeded ? "1 or override" : "n/a"}
      </p>
      <dl className="mt-3 grid gap-2 text-caption sm:grid-cols-2">
        <div>
          <dt className="text-ink-600">Seed</dt>
          <dd className="font-mono text-ink-900">{outcome.result.seed ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-ink-600">Commitment hash</dt>
          <dd className="break-all font-mono text-ink-900">
            {outcome.edition.drawCommitment?.seedHash ?? "—"}
          </dd>
        </div>
      </dl>
      <ol className="mt-3 grid gap-1 text-caption text-ink-600 sm:grid-cols-2">
        {selected.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </Card>
  );
}
