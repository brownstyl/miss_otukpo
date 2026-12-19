import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatDate, formatNaira } from "@/lib/format";
import type { Edition, Refund, Registration, RegistrationStatus } from "@/types/models";

const labels: Record<RegistrationStatus, string> = {
  draft: "Registration started",
  paid: "Payment received",
  registered: "Registered — awaiting the draw",
  selected: "Selected — finalist activation",
  not_selected: "Not selected",
  finalist: "Finalist",
  dropped: "Dropped at the threshold",
  withdrawn: "Withdrawn",
  disqualified: "Disqualified",
  winner: "Winner",
};

const variants = {
  draft: "neutral",
  paid: "success",
  registered: "success",
  selected: "success",
  not_selected: "neutral",
  finalist: "green",
  dropped: "warning",
  withdrawn: "danger",
  disqualified: "danger",
  winner: "gold",
} as const;

function explanation(
  status: RegistrationStatus,
  registration: Registration,
  edition: Edition | null,
  refund: Refund | null,
  carriedOverEdition: Edition | null,
): { body: string; next: string } {
  switch (status) {
    case "draft":
      return {
        body: "Your entry is saved but the mock payment has not been completed.",
        next: "Open Join edition to complete the demo payment.",
      };
    case "paid":
      return { body: "The mock payment was received.", next: "Your registration is being finalized." };
    case "registered":
      return {
        body: `You are registered for ${edition?.name ?? "this edition"}. The admin runs the seeded draw after registration closes.`,
        next: "Watch your dashboard for the draw outcome.",
      };
    case "selected":
      return { body: "The draw selected you.", next: "Finalist activation is in progress." };
    case "finalist":
      return {
        body: "You are a finalist. Share your voting link: online votes decide who proceeds to the physical show — they do not decide the winner.",
        next: "Keep your profile current while voting is open.",
      };
    case "not_selected":
      return {
        body: `You were not selected in the draw.${refund ? ` A ${formatNaira(refund.amountMinor)} mock refund was processed.` : ""}`,
        next: "Your entry is closed for this edition.",
      };
    case "dropped":
      return {
        body: `You did not meet the minimum valid votes and do not proceed to the physical show.${carriedOverEdition ? ` You are carried over to ${carriedOverEdition.name}.` : " You are flagged to carry over to the next season."}${refund ? ` A ${formatNaira(refund.amountMinor)} mock refund was processed.` : ""}`,
        next: "Check the edition rules for the carried-over fee.",
      };
    case "withdrawn":
      return {
        body: `Your entry was withdrawn${registration.statusReason ? `: ${registration.statusReason}` : "."}`,
        next: "Refund policy pending. No automatic refund has been made.",
      };
    case "disqualified":
      return {
        body: `Your entry was disqualified${registration.statusReason ? `: ${registration.statusReason}` : "."}`,
        next: "Refund policy pending. No automatic refund has been made.",
      };
    case "winner":
      return {
        body: "You were appointed to the Hall of Fame after the physical show. The platform does not decide the winner from votes.",
        next: "Your winner appointment is final. No congratulation email is sent in this prototype.",
      };
    default:
      return { body: "Your registration status is being updated.", next: "Refresh to see the latest." };
  }
}

export function StatusTracker({
  registration,
  edition,
  refund,
  carriedOverEdition,
}: {
  registration: Registration | null;
  edition: Edition | null;
  refund: Refund | null;
  carriedOverEdition: Edition | null;
}) {
  if (!registration) {
    return (
      <Card>
        <Badge variant="neutral">Not registered</Badge>
        <h2 className="mt-3 text-heading-md text-ink-900">You have not joined the edition</h2>
        <p className="mt-1 text-body text-ink-600">
          Build and publish your profile, then register for {edition?.name ?? "the current edition"}.
        </p>
      </Card>
    );
  }

  const status = registration.status;
  const copy = explanation(status, registration, edition, refund, carriedOverEdition);

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-heading-md text-ink-900">Your status</h2>
        <Badge variant={variants[status]} dot>
          {labels[status]}
        </Badge>
      </div>
      <p className="mt-3 text-body-lg text-ink-900">{copy.body}</p>
      <p className="mt-2 text-caption text-ink-600">{copy.next}</p>
      <p className="mt-3 text-caption text-ink-400">
        {registration.registeredAt
          ? `Registered ${formatDate(registration.registeredAt)}`
          : "Registration not finalized"}
        {registration.droppedAt ? ` · Dropped ${formatDate(registration.droppedAt)}` : ""}
      </p>
    </Card>
  );
}
