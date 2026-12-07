import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { NoQualifierPanel } from "@/features/admin/NoQualifierPanel";
import type { NoQualifierInput } from "@/features/admin/useAdminVoting";
import type { ThresholdResult } from "@/domain/threshold";
import { formatDateTime } from "@/lib/format";
import type { Edition } from "@/types/models";

export function ThresholdPanel({
  edition,
  threshold,
  names,
  confirmed,
  pending,
  onConfirm,
  onResolve,
}: {
  edition: Edition;
  threshold: ThresholdResult | null;
  names: Record<string, string>;
  confirmed: boolean;
  pending: boolean;
  onConfirm: () => Promise<boolean>;
  onResolve: (input: NoQualifierInput) => Promise<boolean>;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const closePassed =
    edition.status === "voting_closed" && Date.now() >= Date.parse(edition.votingClosesAt);

  if (!closePassed) {
    return (
      <Card>
        <h2 className="text-heading-md text-ink-900">Threshold preview</h2>
        <p className="mt-1 text-body text-ink-600">
          Voting must close before the threshold is evaluated. Voting closes{" "}
          {formatDateTime(edition.votingClosesAt)}.
        </p>
      </Card>
    );
  }

  if (!threshold) {
    return (
      <Card>
        <h2 className="text-heading-md text-ink-900">Threshold preview</h2>
        <p className="mt-1 text-body text-ink-600">The threshold preview is not available yet.</p>
      </Card>
    );
  }

  const highestVotes = Math.max(
    0,
    ...[...threshold.eligible, ...threshold.dropped].map((candidate) => candidate.validVotes),
  );

  if (threshold.noQualifier) {
    return (
      <NoQualifierPanel
        edition={edition}
        highestVotes={highestVotes}
        pending={pending}
        onResolve={onResolve}
      />
    );
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-heading-md text-ink-900">Threshold preview</h2>
        <Badge variant={confirmed ? "success" : "warning"} dot>
          {confirmed ? "Confirmed" : "Not confirmed"}
        </Badge>
      </div>
      <p className="mt-1 text-body text-ink-600">
        {threshold.eligible.length} eligible · {threshold.dropped.length} below the{" "}
        {edition.minimumVotes}-vote threshold.
      </p>

      {threshold.dropped.length > 0 ? (
        <ul className="mt-3 space-y-1 text-caption text-ink-600">
          {threshold.dropped.map((candidate) => (
            <li key={candidate.contestantId} className="flex justify-between gap-2">
              <span>{names[candidate.contestantId] ?? candidate.contestantId}</span>
              <span className="font-semibold text-ink-900">{candidate.validVotes} valid votes</span>
            </li>
          ))}
        </ul>
      ) : null}

      {confirmed ? (
        <p className="mt-3 text-caption text-ink-600">
          Eliminations were confirmed. Dropped finalists are carried over and excluded from the
          winner calculation.
        </p>
      ) : (
        <Button
          type="button"
          variant="accent"
          className="mt-4"
          disabled={pending}
          onClick={() => setConfirmOpen(true)}
        >
          Confirm eliminations
        </Button>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm threshold eliminations?"
        description="Finalists below the minimum valid-vote count will be dropped, flagged for carry-over, and refunded under the configured policy."
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              isLoading={pending}
              onClick={async () => {
                const ok = await onConfirm();
                if (ok) setConfirmOpen(false);
              }}
            >
              Confirm eliminations
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-600">
          Nothing changes until this confirmation. The dropped list and threshold are written to
          the audit log.
        </p>
      </Modal>
    </Card>
  );
}
