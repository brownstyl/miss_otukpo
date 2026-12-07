import { useState } from "react";
import { FlaskConical, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useDemoControls } from "@/features/admin/useDemoControls";
import type { DemoPhase } from "@/types/views";

const phases: Array<{ phase: DemoPhase; label: string; hint: string }> = [
  { phase: "registration_open", label: "Registration Open", hint: "Signup, profile, and mock payment" },
  { phase: "registration_closed", label: "Registration Closed", hint: "Commitment published; draw pending" },
  { phase: "voting", label: "Voting", hint: "Default snapshot with live votes" },
  { phase: "results", label: "Results Ready", hint: "Threshold drops, refunds, carry-over" },
];

type Confirmation = { type: "phase"; phase: DemoPhase } | { type: "reset" } | null;

export function DemoControlPanel() {
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const { pending, error, applyPhase, reset } = useDemoControls();

  const selected = confirmation?.type === "phase"
    ? phases.find((item) => item.phase === confirmation.phase)
    : null;

  const confirm = () => {
    if (!confirmation) return;
    if (confirmation.type === "phase") void applyPhase(confirmation.phase);
    else void reset();
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2">
      {open ? (
        <div className="w-[19rem] rounded-feature border border-line bg-ivory-50 p-4 shadow-lift">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
                <FlaskConical className="h-5 w-5 text-gold-600" aria-hidden="true" />
                Demo controls
              </p>
              <Badge variant="gold" className="mt-1">
                Demo only
              </Badge>
            </div>
            <button
              type="button"
              aria-label="Close demo controls"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-ink-600 hover:bg-ivory-100 hover:text-ink-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-3 text-caption text-ink-600">
            Load a complete, internally consistent snapshot. The page reloads after switching.
          </p>

          <div className="mt-3 flex flex-col gap-2">
            {phases.map((item) => (
              <button
                key={item.phase}
                type="button"
                disabled={pending}
                onClick={() => setConfirmation({ type: "phase", phase: item.phase })}
                className="rounded-control border border-line bg-white px-3 py-2 text-left transition hover:border-gold-500 disabled:opacity-60"
              >
                <span className="block text-caption font-semibold text-ink-900">{item.label}</span>
                <span className="block text-[0.7rem] text-ink-600">{item.hint}</span>
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            disabled={pending}
            onClick={() => setConfirmation({ type: "reset" })}
          >
            Reset demo data
          </Button>

          {error ? (
            <p role="alert" className="mt-2 text-caption font-medium text-danger">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}

      <Button
        type="button"
        variant="accent"
        size="sm"
        leftIcon={<FlaskConical className="h-4 w-4" />}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        Demo controls
      </Button>

      <Modal
        open={confirmation !== null}
        onClose={() => setConfirmation(null)}
        title={
          confirmation?.type === "reset"
            ? "Reset demo data?"
            : `Switch to ${selected?.label ?? "this snapshot"}?`
        }
        description={
          confirmation?.type === "reset"
            ? "This clears the prototype namespace, reloads the default Voting snapshot, and signs you out."
            : "This replaces the current demo data and resets inconsistent outcomes. The page reloads."
        }
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setConfirmation(null)}>
              Cancel
            </Button>
            <Button type="button" isLoading={pending} onClick={confirm}>
              {confirmation?.type === "reset" ? "Reset demo" : "Load snapshot"}
            </Button>
          </>
        }
      >
        <p className="text-body text-ink-600">
          {confirmation?.type === "reset"
            ? "Every account, registration, vote, refund, and audit entry in this browser will be replaced."
            : "Phase jumps reset earlier demo edits. Treat each snapshot as a separate scene."}
        </p>
      </Modal>
    </div>
  );
}
