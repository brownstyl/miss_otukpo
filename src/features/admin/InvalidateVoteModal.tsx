import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { formatDateTime } from "@/lib/format";
import type { AdminVoteRow } from "@/types/views";

export function InvalidateVoteModal({
  row,
  open,
  pending,
  onClose,
  onInvalidate,
}: {
  row: AdminVoteRow | null;
  open: boolean;
  pending: boolean;
  onClose: () => void;
  onInvalidate: (voteId: string, reason: string) => Promise<boolean>;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setReason("");
    setError(null);
  }, [row?.vote.id, open]);

  if (!row) return null;

  const handleConfirm = async () => {
    if (reason.trim().length < 10) {
      setError("Provide a reason of at least 10 characters.");
      return;
    }
    const ok = await onInvalidate(row.vote.id, reason.trim());
    if (ok) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mark this vote invalid?"
      description={`${row.contestantName} · cast ${formatDateTime(row.vote.createdAt)} · reference •••• ${row.vote.voterPhoneLast4}`}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="danger" isLoading={pending} onClick={() => void handleConfirm()}>
            Mark invalid
          </Button>
        </>
      }
    >
      <p className="text-body text-ink-600">
        The vote record and phone hash remain. Invalid votes are excluded from counts,
        leaderboards, threshold evaluation, and the winner calculation. The phone is not allowed to
        vote again.
      </p>
      <Textarea
        label="Reason (10+ characters)"
        className="mt-4"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        error={error ?? undefined}
      />
    </Modal>
  );
}
