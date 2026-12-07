import type { RegistrationStatus } from "@/types/models";

export interface ThresholdCandidate {
  contestantId: string;
  status: RegistrationStatus;
  validVotes: number;
}

export interface ThresholdResult {
  eligible: ThresholdCandidate[];
  dropped: ThresholdCandidate[];
  noQualifier: boolean;
}

export function evaluateThreshold(
  candidates: readonly ThresholdCandidate[],
  minimumVotes: number,
): ThresholdResult {
  const finalists = candidates.filter((candidate) => candidate.status === "finalist");
  const eligible = finalists.filter((candidate) => candidate.validVotes >= minimumVotes);
  const dropped = finalists.filter((candidate) => candidate.validVotes < minimumVotes);
  return { eligible, dropped, noQualifier: eligible.length === 0 };
}

export function isValidLoweredThreshold(value: number, highestVotes: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= highestVotes;
}

export function isEligibleForCarryOver(status: RegistrationStatus): boolean {
  return status === "finalist" || status === "dropped";
}
