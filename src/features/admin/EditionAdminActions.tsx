import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { Select } from "@/components/ui/Select";
import { DrawCommitmentPanel } from "@/features/admin/DrawCommitmentPanel";
import type { ManualEditionTransition } from "@/domain/editionLifecycle";
import type { Edition, EditionId } from "@/types/models";

const phaseLabels: Record<ManualEditionTransition, string> = {
  registration_open: "Registration open",
  registration_closed: "Registration closed",
  voting_open: "Voting open",
  voting_closed: "Voting closed",
};

export function EditionAdminActions({
  edition,
  editions,
  transitions,
  pending,
  onSelect,
  onPublish,
  onTransition,
}: {
  edition: Edition | null;
  editions: Edition[];
  transitions: ManualEditionTransition[];
  pending: boolean;
  onSelect: (id: EditionId) => void;
  onPublish: () => void;
  onTransition: (status: ManualEditionTransition) => void;
}) {
  const [nextPhase, setNextPhase] = useState<ManualEditionTransition | "">("");

  useEffect(() => {
    setNextPhase(transitions[0] ?? "");
  }, [edition?.id, edition?.status, transitions]);

  if (!edition) return null;

  return (
    <>
      {editions.length > 0 ? (
        <div className="mt-6 max-w-md">
          <Select
            label="Edition"
            value={edition.id}
            onChange={(event) => onSelect(event.target.value)}
          >
            {editions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}{item.isCurrent ? " (current)" : ""}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
      <section className="mt-6 rounded-card border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-heading-md text-ink-900">Manual phase transition</h2>
          <EditionStatusBadge status={edition.status} />
        </div>
        <p className="mt-1 text-caption text-ink-600">
          Date windows and the completed draw gate each transition. Completed and voided editions
          use their dedicated result flows.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Select
            label="Next phase"
            value={nextPhase}
            onChange={(event) =>
              setNextPhase(transitions.find((status) => status === event.target.value) ?? "")
            }
            containerClassName="w-full sm:max-w-sm"
          >
            {transitions.length === 0 ? (
              <option value="">No phase transition available now</option>
            ) : null}
            {transitions.map((status) => (
              <option key={status} value={status}>
                {phaseLabels[status]}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            variant="outline"
            disabled={!nextPhase || pending}
            isLoading={pending}
            onClick={() => {
              if (nextPhase) onTransition(nextPhase);
            }}
          >
            Apply phase
          </Button>
        </div>
      </section>
      <div className="mt-6">
        <DrawCommitmentPanel
          edition={edition}
          pending={pending}
          onPublish={onPublish}
        />
      </div>
    </>
  );
}
