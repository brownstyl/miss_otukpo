import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/toastContext";
import { DrawCommitmentPanel } from "@/features/admin/DrawCommitmentPanel";
import { DrawResultSummary } from "@/features/admin/DrawResultSummary";
import { useAdminDraw } from "@/features/admin/useAdminDraw";
import { formatDateTime } from "@/lib/format";
import type { AdminRegistrationRow } from "@/types/views";

type Confirmation = "run" | "override" | null;

export function DrawPanel({
  actorId,
  editionId,
  rows,
  onDrawn,
}: {
  actorId: string;
  editionId: string;
  rows: AdminRegistrationRow[];
  onDrawn: () => void | Promise<void>;
}) {
  const draw = useAdminDraw(actorId, editionId);
  const { toast } = useToast();
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  if (draw.loading) {
    return (
      <Card className="mt-6">
        <p className="text-body text-ink-600">Loading draw state…</p>
      </Card>
    );
  }
  if (!draw.edition) return null;

  const edition = draw.edition;
  const initialCandidates = rows.filter((row) =>
    ["paid", "registered"].includes(row.registration.status),
  );
  const overrideCandidates = rows.filter((row) =>
    ["paid", "registered", "selected", "finalist", "not_selected"].includes(
      row.registration.status,
    ),
  );
  const candidateCount = draw.drawRun ? overrideCandidates.length : initialCandidates.length;
  const drawReady =
    edition.status === "registration_closed" &&
    Date.now() >= Date.parse(edition.registrationClosesAt);
  const canRun = drawReady && !draw.drawRun && initialCandidates.length > 0;
  const canOverride =
    drawReady && draw.drawRun && draw.overrideCount < 1 && overrideCandidates.length > 0;

  const open = (mode: "run" | "override") => {
    setReason("");
    setFormError(null);
    setConfirmation(mode);
  };

  const handleConfirm = async () => {
    if (confirmation === "override" && reason.trim().length < 10) {
      setFormError("An override needs a reason of at least 10 characters.");
      return;
    }
    const ok = await draw.run(confirmation === "override" ? reason.trim() : undefined);
    if (!ok) return;
    setConfirmation(null);
    await onDrawn();
    toast({
      title: confirmation === "override" ? "Draw override complete" : "Draw complete",
      description: "Selections, refunds, and the audit entry were updated.",
      variant: "success",
    });
  };

  const handlePublish = async () => {
    const ok = await draw.publishCommitment();
    if (ok) {
      toast({
        title: "Commitment published",
        description: "The seed hash is now published before the draw.",
        variant: "success",
      });
    }
  };

  return (
    <div className="mt-6 flex flex-col gap-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-heading-md text-ink-900">Seeded draw</h2>
          <Badge variant={draw.drawRun ? "success" : "outline"} dot>
            {draw.drawRun ? "Draw run" : "Not run"}
          </Badge>
        </div>
        <dl className="mt-3 grid gap-2 text-caption sm:grid-cols-3">
          <div>
            <dt className="text-ink-600">Eligible candidates</dt>
            <dd className="font-semibold text-ink-900">{candidateCount}</dd>
          </div>
          <div>
            <dt className="text-ink-600">Finalist target</dt>
            <dd className="font-semibold text-ink-900">{edition.finalistTarget}</dd>
          </div>
          <div>
            <dt className="text-ink-600">Overrides used</dt>
            <dd className="font-semibold text-ink-900">{draw.overrideCount} / 1</dd>
          </div>
        </dl>

        {!drawReady ? (
          <p className="mt-3 rounded-control border border-line bg-ivory-100 p-3 text-caption text-ink-600">
            The draw unlocks only when the edition is registration-closed and the close time has
            passed. Registration closes {formatDateTime(edition.registrationClosesAt)}.
          </p>
        ) : null}

        {draw.error ? (
          <p role="alert" className="mt-3 text-caption font-medium text-danger-ink">
            {draw.error}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="accent"
            disabled={!canRun || draw.pending}
            onClick={() => open("run")}
          >
            Run random draw
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!canOverride || draw.pending}
            onClick={() => open("override")}
          >
            Override re-run
          </Button>
        </div>
      </Card>

      <DrawCommitmentPanel
        edition={edition}
        pending={draw.pending}
        onPublish={handlePublish}
      />

      {draw.lastDraw ? <DrawResultSummary rows={rows} outcome={draw.lastDraw} /> : null}

      <Modal
        open={confirmation !== null}
        onClose={() => setConfirmation(null)}
        title={confirmation === "override" ? "Override the draw?" : "Run the random draw?"}
        description={
          confirmation === "override"
            ? "Previous selections and refunds will be recalculated. Only one override is allowed per edition."
            : "Exactly N finalists are selected, the commitment is verified, the seed is revealed, and not-selected entries are refunded."
        }
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setConfirmation(null)}>
              Cancel
            </Button>
            <Button type="button" isLoading={draw.pending} onClick={() => void handleConfirm()}>
              {confirmation === "override" ? "Run override" : "Run draw"}
            </Button>
          </>
        }
      >
        {confirmation === "override" ? (
          <Textarea
            label="Override reason (10+ characters)"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            error={formError ?? undefined}
          />
        ) : (
          <p className="text-body text-ink-600">
            This action writes the seed, hash verification state, and ordered result to the audit
            log.
          </p>
        )}
      </Modal>
    </div>
  );
}
