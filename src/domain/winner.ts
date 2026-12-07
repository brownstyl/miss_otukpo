import type { RegistrationStatus } from "@/types/models";

export interface WinnerCandidate {
  contestantId: string;
  status: RegistrationStatus;
  validVotes: number;
}

export interface WinnerResult {
  winnerId: string | null;
  tiedIds: string[];
  maxVotes: number;
  requiresTieBreak: boolean;
}

const ineligibleStatuses: RegistrationStatus[] = ["dropped", "withdrawn", "disqualified", "not_selected"];

export function isEligibleForWin(status: RegistrationStatus): boolean {
  return status === "finalist" || status === "selected";
}

export function calculateWinner(candidates: readonly WinnerCandidate[]): WinnerResult {
  const eligible = candidates.filter(
    (candidate) =>
      isEligibleForWin(candidate.status) && !ineligibleStatuses.includes(candidate.status),
  );
  const maxVotes = Math.max(0, ...eligible.map((candidate) => candidate.validVotes));
  const leaders = eligible.filter((candidate) => candidate.validVotes === maxVotes);

  if (leaders.length === 0) {
    return { winnerId: null, tiedIds: [], maxVotes: 0, requiresTieBreak: false };
  }
  if (leaders.length === 1) {
    return {
      winnerId: leaders[0]!.contestantId,
      tiedIds: [],
      maxVotes,
      requiresTieBreak: false,
    };
  }
  return {
    winnerId: null,
    tiedIds: leaders.map((candidate) => candidate.contestantId),
    maxVotes,
    requiresTieBreak: true,
  };
}
