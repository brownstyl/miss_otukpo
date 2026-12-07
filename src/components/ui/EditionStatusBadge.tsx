import { Badge } from "@/components/ui/Badge";
import type { EditionStatus } from "@/types/models";

const labels: Record<EditionStatus, string> = {
  draft: "Draft",
  registration_open: "Registration open",
  registration_closed: "Registration closed",
  voting_open: "Voting open",
  voting_closed: "Voting closed",
  completed: "Completed",
  voided: "Voided",
};

const variants = {
  draft: "neutral",
  registration_open: "success",
  registration_closed: "warning",
  voting_open: "success",
  voting_closed: "warning",
  completed: "gold",
  voided: "danger",
} as const;

export function EditionStatusBadge({ status }: { status: EditionStatus }) {
  return (
    <Badge variant={variants[status]} dot>
      {labels[status]}
    </Badge>
  );
}
