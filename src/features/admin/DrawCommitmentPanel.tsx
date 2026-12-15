import { Shield, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { verifySeedCommitment } from "@/domain/draw";
import { formatDateTime } from "@/lib/format";
import type { Edition } from "@/types/models";

export function DrawCommitmentPanel({
  edition,
  pending,
  onPublish,
}: {
  edition: Edition;
  pending: boolean;
  onPublish: () => void | Promise<void>;
}) {
  const commitment = edition.drawCommitment;
  const canPublish =
    !commitment &&
    edition.status === "registration_open" &&
    Date.now() < Date.parse(edition.registrationClosesAt);

  if (!commitment) {
    return (
      <Card>
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
          <div>
            <h2 className="text-heading-md text-ink-900">Draw commitment</h2>
            <p className="mt-1 text-body text-ink-600">
              Publish a SHA-256 hash of the draw seed before registration closes. The seed is
              revealed and verified when the draw runs.
            </p>
            {canPublish ? (
              <Button
                type="button"
                variant="accent"
                size="sm"
                className="mt-3"
                isLoading={pending}
                onClick={() => void onPublish()}
              >
                Publish commitment
              </Button>
            ) : (
              <p className="mt-3 text-caption text-ink-600">
                Publishing is available only while registration is open.
              </p>
            )}
          </div>
        </div>
      </Card>
    );
  }

  const verified =
    commitment.revealedSeed !== null &&
    verifySeedCommitment(Number(commitment.revealedSeed), commitment.seedHash);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-heading-md text-ink-900">Draw commitment</h2>
        {commitment.revealedSeed === null ? (
          <Badge variant="outline">Seed hidden</Badge>
        ) : verified ? (
          <Badge variant="success" dot>
            Verified
          </Badge>
        ) : (
          <Badge variant="danger" dot>
            Mismatch
          </Badge>
        )}
      </div>
      <dl className="mt-3 space-y-2 text-body">
        <div>
          <dt className="text-caption text-ink-600">Seed hash (SHA-256)</dt>
          <dd className="break-all font-mono text-caption text-ink-900">{commitment.seedHash}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Committed</dt>
          <dd className="text-ink-900">{formatDateTime(commitment.committedAt)}</dd>
        </div>
        {commitment.revealedSeed !== null ? (
          <div className="flex items-center gap-2">
            <div>
              <dt className="text-caption text-ink-600">Revealed seed</dt>
              <dd className="font-mono text-ink-900">{commitment.revealedSeed}</dd>
            </div>
            {verified ? (
              <ShieldCheck className="mt-4 h-4 w-4 text-success-ink" aria-label="Commitment verified" />
            ) : null}
          </div>
        ) : null}
      </dl>
    </Card>
  );
}
