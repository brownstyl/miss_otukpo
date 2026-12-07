import { sha256Hex } from "@/lib/hash";
import { shuffleWithSeed } from "@/lib/seededRng";
import { AppError } from "@/types/errors";
import type { EditionStatus } from "@/types/models";

export interface DrawInput {
  candidateIds: readonly string[];
  finalistTarget: number;
  seed: number | null;
}

export interface DrawResult {
  orderedCandidateIds: string[];
  selectedIds: string[];
  notSelectedIds: string[];
  seed: number | null;
  drawNeeded: boolean;
}

export interface DrawGate {
  editionStatus: EditionStatus;
  now: string;
  registrationClosesAt: string;
  drawRuns: number;
  overrideCount: number;
}

export function selectFinalistsBySeed({
  candidateIds,
  finalistTarget,
  seed,
}: DrawInput): DrawResult {
  if (finalistTarget < 1) {
    throw new AppError("DRAW_NOT_ALLOWED", "The finalist target must be at least one.");
  }

  const orderedCandidateIds = [...candidateIds].sort();
  if (orderedCandidateIds.length <= finalistTarget) {
    return {
      orderedCandidateIds,
      selectedIds: orderedCandidateIds,
      notSelectedIds: [],
      seed: null,
      drawNeeded: false,
    };
  }

  if (seed === null) {
    throw new AppError("DRAW_COMMITMENT_MISSING", "A seed is required to run this draw.");
  }

  const shuffled = shuffleWithSeed(orderedCandidateIds, seed);
  return {
    orderedCandidateIds,
    selectedIds: shuffled.slice(0, finalistTarget),
    notSelectedIds: shuffled.slice(finalistTarget),
    seed,
    drawNeeded: true,
  };
}

export function commitSeed(seed: number): string {
  return sha256Hex(String(seed));
}

export function verifySeedCommitment(seed: number, seedHash: string): boolean {
  return commitSeed(seed) === seedHash;
}

export function assertDrawAllowed({
  editionStatus,
  now,
  registrationClosesAt,
  drawRuns,
  overrideCount,
}: DrawGate): void {
  if (editionStatus !== "registration_closed" || Date.parse(now) < Date.parse(registrationClosesAt)) {
    throw new AppError("DRAW_NOT_ALLOWED", "The draw is only available after registration closes.");
  }
  if (drawRuns === 0) return;
  if (drawRuns >= 2 || overrideCount >= 1) {
    throw new AppError("OVERRIDE_LIMIT_REACHED", "This edition has already used its single draw override.");
  }
}
