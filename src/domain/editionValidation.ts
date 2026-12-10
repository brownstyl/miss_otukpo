import { AppError } from "@/types/errors";
import type { Edition } from "@/types/models";

const dateFields = [
  "registrationOpensAt",
  "registrationClosesAt",
  "votingOpensAt",
  "votingClosesAt",
  "contestDate",
] as const;

const dateLabels: Record<(typeof dateFields)[number], string> = {
  registrationOpensAt: "registration open date",
  registrationClosesAt: "registration close date",
  votingOpensAt: "voting open date",
  votingClosesAt: "voting close date",
  contestDate: "contest date",
};

export function assertValidEdition(
  edition: Edition,
  previous: Edition | undefined,
  now: number,
): void {
  if (edition.year < new Date(now).getFullYear()) {
    throw new AppError("INVALID_INPUT", "Edition year cannot be in the past.");
  }
  if (!Number.isInteger(edition.finalistTarget) || edition.finalistTarget < 1) {
    throw new AppError("INVALID_INPUT", "The finalist target must be at least one.");
  }
  if (!Number.isInteger(edition.minimumVotes) || edition.minimumVotes < 0) {
    throw new AppError("INVALID_INPUT", "The minimum vote threshold cannot be negative.");
  }
  if (!Number.isInteger(edition.registrationFeeMinor) || edition.registrationFeeMinor < 0) {
    throw new AppError("INVALID_INPUT", "The registration fee cannot be negative.");
  }
  if (dateFields.some((field) => Number.isNaN(Date.parse(edition[field])))) {
    throw new AppError("INVALID_INPUT", "Every edition date must be a valid date.");
  }
  if (Date.parse(edition.registrationClosesAt) <= Date.parse(edition.registrationOpensAt)) {
    throw new AppError("INVALID_INPUT", "Registration must close after it opens.");
  }
  if (Date.parse(edition.votingClosesAt) <= Date.parse(edition.votingOpensAt)) {
    throw new AppError("INVALID_INPUT", "Voting must close after it opens.");
  }
  if (edition.status === "draft" && Date.parse(edition.registrationClosesAt) < now) {
    throw new AppError(
      "INVALID_INPUT",
      "A draft edition cannot have a registration window in the past.",
    );
  }
  if (edition.status === "draft" && Date.parse(edition.contestDate) < now) {
    throw new AppError(
      "INVALID_INPUT",
      "A draft edition cannot be set entirely in the past.",
    );
  }

  if (!previous) {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    if (dateFields.some((field) => Date.parse(edition[field]) < startOfToday.getTime())) {
      throw new AppError("INVALID_INPUT", "A new edition cannot start with dates in the past.");
    }
    return;
  }

  for (const field of dateFields) {
    if (edition[field] !== previous[field] && Date.parse(edition[field]) < now) {
      throw new AppError(
        "INVALID_INPUT",
        `The ${dateLabels[field]} cannot be moved into the past.`,
      );
    }
  }
}
