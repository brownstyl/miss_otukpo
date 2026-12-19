import { formatDate } from "@/lib/format";
import type { Edition } from "@/types/models";
import type { PublicContestant } from "@/types/views";

export function VotingClosedNotice({
  edition,
  contestant,
}: {
  edition: Edition;
  contestant: PublicContestant;
}) {
  const status = contestant.registration.status;
  let message = "Voting is not open right now.";
  if (status === "winner") message = "This contestant won the edition after the physical show. Voting has concluded.";
  else if (status === "paid" || status === "registered") {
    message = "This contestant is registered. Voting opens after the finalist draw.";
  } else if (edition.status === "completed") message = "The edition has concluded.";
  else if (edition.status === "voided") message = "This edition was voided. No winner was appointed.";
  else if (edition.status === "voting_closed") message = "Voting has closed for this edition.";
  else if (edition.status === "voting_open") {
    message =
      Date.now() < Date.parse(edition.votingOpensAt)
        ? `Voting opens on ${formatDate(edition.votingOpensAt)}.`
        : `Voting closed on ${formatDate(edition.votingClosesAt)}.`;
  } else if (edition.status === "registration_open" || edition.status === "registration_closed") {
    message = `Voting opens on ${formatDate(edition.votingOpensAt)}.`;
  }

  return (
    <div className="rounded-control border border-line bg-ivory-100 p-4" role="status">
      <p className="text-body font-semibold text-ink-900">Voting unavailable</p>
      <p className="mt-1 text-body text-ink-600">{message}</p>
    </div>
  );
}
