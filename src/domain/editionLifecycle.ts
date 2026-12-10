import { isWithinWindow } from "@/lib/dates";
import type { Edition, EditionStatus } from "@/types/models";

export type ManualEditionTransition = Extract<
  EditionStatus,
  "registration_open" | "registration_closed" | "voting_open" | "voting_closed"
>;

export function availableEditionTransitions(
  edition: Edition,
  now: string,
  hasDrawRun: boolean,
): ManualEditionTransition[] {
  switch (edition.status) {
    case "draft":
      return isWithinWindow(now, edition.registrationOpensAt, edition.registrationClosesAt)
        ? ["registration_open"]
        : [];
    case "registration_open":
      return Date.parse(now) >= Date.parse(edition.registrationClosesAt)
        ? ["registration_closed"]
        : [];
    case "registration_closed":
      return hasDrawRun &&
        isWithinWindow(now, edition.votingOpensAt, edition.votingClosesAt)
        ? ["voting_open"]
        : [];
    case "voting_open":
      return Date.parse(now) >= Date.parse(edition.votingClosesAt)
        ? ["voting_closed"]
        : [];
    case "voting_closed":
    case "completed":
    case "voided":
      return [];
  }
}
