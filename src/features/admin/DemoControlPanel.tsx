import { useState } from "react";
import { FlaskConical, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useDemoControls } from "@/features/admin/useDemoControls";
import type { DemoPhase, DemoRole } from "@/types/views";

const phases: Array<{ phase: DemoPhase; label: string; hint: string }> = [
  { phase: "registration_open", label: "Registration Open", hint: "Signup, profile, and mock payment" },
  { phase: "registration_closed", label: "Registration Closed", hint: "Commitment published; draw pending" },
  { phase: "voting", label: "Voting", hint: "Default snapshot with live votes" },
  { phase: "results", label: "Results Ready", hint: "Threshold drops, refunds, carry-over" },
];

const roles: Array<{ role: DemoRole; label: string }> = [
  { role: "visitor", label: "Visitor" },
  { role: "contestant", label: "Contestant" },
  { role: "admin", label: "Admin" },
];

type Confirmation = { type: "phase"; phase: DemoPhase } | { type: "reset" } | null;

export function DemoControlPanel() {
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const {
    pending,
    actionPending,
    fixedSeed,
    failureArmed,
    fixedSeedValue,
    error,
    applyPhase,
    reset,
    switchRole,
    addVote,
    toggleFixedSeed,
    armFailure,
  } = useDemoControls();
  const busy = pending || actionPending;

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
        <div className="max-h-[calc(100vh-6rem)] w-[20rem] overflow-y-auto rounded-feature border border-line bg-ivory-50 p-4 shadow-lift">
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
            Demo-only controls. Phase switches replace sample data and reload the page.
          </p>

          <p className="mt-4 text-label font-semibold uppercase tracking-[0.1em] text-forest-800">
            Role
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {roles.map((item) => (
              <Button
                key={item.role}
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void switchRole(item.role)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <p className="mt-4 text-label font-semibold uppercase tracking-[0.1em] text-forest-800">
            Demo actions
          </p>
          <div className="mt-1 flex flex-col gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => void addVote()}
            >
              Add fake vote
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={toggleFixedSeed}>
              Fixed draw seed: {fixedSeed ? `On (${fixedSeedValue})` : "Off (crypto)"}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={armFailure}>
              {failureArmed ? "Failure armed — next request" : "Arm next request failure"}
            </Button>
          </div>

          <p className="mt-4 text-label font-semibold uppercase tracking-[0.1em] text-forest-800">
            Phase snapshot
          </p>

          <div className="mt-1 flex flex-col gap-2">
            {phases.map((item) => (
              <button
                key={item.phase}
                type="button"
                disabled={busy}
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
            disabled={busy}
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
