import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { canBeWithdrawnOrDisqualified } from "@/domain/registrationStateMachine";
import {
  registrationStatusLabel,
  registrationStatusVariant,
} from "@/features/admin/registrationStatus";
import { formatDate, formatNaira } from "@/lib/format";
import type { AdminRegistrationRow } from "@/types/views";

export function RegistrationDetailModal({
  row,
  open,
  pending,
  onClose,
  onExit,
  onInduct,
  hasWinner,
}: {
  row: AdminRegistrationRow | null;
  open: boolean;
  pending: boolean;
  onClose: () => void;
  onExit: (status: "withdrawn" | "disqualified", reason: string) => Promise<boolean>;
  onInduct?: (contestantId: string) => Promise<boolean>;
  hasWinner?: boolean;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setReason("");
    setError(null);
  }, [row?.registration.id, open]);

  if (!row) return null;

  const { registration, profile, user, payment, refund } = row;
  const canExit = canBeWithdrawnOrDisqualified(registration.status);
  const canInduct =
    Boolean(onInduct) && !hasWinner && registration.status === "finalist";

  const handleInduct = async () => {
    if (!onInduct) return;
    setError(null);
    const ok = await onInduct(registration.contestantId);
    if (ok) onClose();
  };

  const handleExit = async (status: "withdrawn" | "disqualified") => {
    if (reason.trim().length < 10) {
      setError("Provide a reason of at least 10 characters.");
      return;
    }
    setError(null);
    const ok = await onExit(status, reason.trim());
    if (ok) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registration detail"
      description={profile?.displayName ?? "Unknown contestant"}
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={registrationStatusVariant[registration.status]}>
          {registrationStatusLabel[registration.status]}
        </Badge>
        <span className="text-caption text-ink-600">{user?.email ?? "No email"}</span>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-caption text-ink-600">Age</dt>
          <dd className="text-body text-ink-900">{profile?.age ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Location</dt>
          <dd className="text-body text-ink-900">{profile?.location ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Phone reference</dt>
          <dd className="text-body text-ink-900">
            {user?.phoneLast4 ? `•••• ${user.phoneLast4}` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Registered</dt>
          <dd className="text-body text-ink-900">{formatDate(registration.registeredAt)}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Payment</dt>
          <dd className="text-body text-ink-900">
            {payment ? `${formatNaira(payment.amountMinor)} · ${payment.status}` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Refund</dt>
          <dd className="text-body text-ink-900">
            {refund ? `${formatNaira(refund.amountMinor)} · ${refund.status}` : "No refund recorded"}
          </dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Carried over</dt>
          <dd className="text-body text-ink-900">{registration.isCarriedOver ? "Yes" : "No"}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Valid votes</dt>
          <dd className="text-body text-ink-900">{row.validVotes}</dd>
        </div>
      </dl>

      {registration.statusReason ? (
        <p className="mt-4 rounded-control border border-line bg-ivory-100 p-3 text-caption text-ink-600">
          Recorded reason: {registration.statusReason}
        </p>
      ) : null}

      {canInduct ? (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-body font-semibold text-ink-900">Hall of Fame</h3>
          <p className="mt-1 text-caption text-ink-600">
            One tap moves this finalist into the Hall of Fame with her profile, records her as the
            edition winner, completes the edition, and logs the action. The online vote count is
            kept as a snapshot; it does not decide the winner.
          </p>
          <Button
            type="button"
            variant="accent"
            className="mt-3"
            isLoading={pending}
            onClick={() => void handleInduct()}
          >
            Move to Hall of Fame
          </Button>
        </div>
      ) : null}

      {canExit ? (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="text-body font-semibold text-ink-900">Record an exit</h3>
          <p className="mt-1 text-caption text-ink-600">
            Withdrawal or disqualification is terminal and is written to the audit log. Refunds show
            “Policy pending”; no automatic refund is made.
          </p>
          <Textarea
            label="Reason (10+ characters)"
            className="mt-3"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            error={error ?? undefined}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              isLoading={pending}
              onClick={() => void handleExit("withdrawn")}
            >
              Record withdrawal
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={pending}
              onClick={() => void handleExit("disqualified")}
            >
              Disqualify
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-5 rounded-control border border-line bg-ivory-100 p-3 text-caption text-ink-600">
          This registration is terminal ({registrationStatusLabel[registration.status]}); no
          further exit action is available.
        </p>
      )}
    </Modal>
  );
}
