import { Shield, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { verifySeedCommitment } from "@/domain/draw";
import { formatDateTime } from "@/lib/format";
import type { Edition } from "@/types/models";

export function DrawCommitmentCard({ edition }: { edition: Edition }) {
  const commitment = edition.drawCommitment;

  if (!commitment) {
    return (
      <Card variant="muted">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
          <div>
            <h3 className="text-heading-md text-ink-900">Draw commitment</h3>
            <p className="mt-1 text-body text-ink-600">
              No seed hash has been published yet. The admin publishes it before registration
              closes so the finalist draw can be checked later.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const revealed = commitment.revealedSeed;
  const verified =
    revealed === null ? null : verifySeedCommitment(Number(revealed), commitment.seedHash);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-heading-md text-ink-900">Draw commitment</h3>
          <p className="mt-1 text-body text-ink-600">
            Publishing the hash before registration closes lets anyone verify the seed revealed at
            the draw.
          </p>
        </div>
        {revealed === null ? (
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

      <dl className="mt-4 space-y-3 text-body">
        <div>
          <dt className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
            Seed hash (SHA-256)
          </dt>
          <dd className="mt-1 break-all font-mono text-caption text-ink-900">{commitment.seedHash}</dd>
        </div>
        <div>
          <dt className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
            Committed
          </dt>
          <dd className="mt-0.5 text-ink-900">{formatDateTime(commitment.committedAt)}</dd>
        </div>
        {revealed !== null ? (
          <>
            <div>
              <dt className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
                Revealed seed
              </dt>
              <dd className="mt-1 font-mono text-body text-ink-900">{revealed}</dd>
            </div>
            <div>
              <dt className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
                Revealed
              </dt>
              <dd className="mt-0.5 flex items-center gap-2 text-ink-900">
                {formatDateTime(commitment.revealedAt)}
                {verified ? (
                  <ShieldCheck className="h-4 w-4 text-success-ink" aria-label="Commitment verified" />
                ) : null}
              </dd>
            </div>
          </>
        ) : (
          <p className="text-caption text-ink-600">
            The seed stays private until the draw runs. Transparency mode:{" "}
            {edition.drawTransparencyMode.replace(/_/g, " ")}.
          </p>
        )}
      </dl>
    </Card>
  );
}
