import { nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { calculateWinner } from "@/domain/winner";
import { AppError } from "@/types/errors";
import type { Edition, Registration, Winner } from "@/types/models";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { finalistCandidates, thresholdAlreadyConfirmed } from "@/services/resultsHelpers";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export async function getWinnerForEdition(editionId: string): Promise<Winner | null> {
  ensureSeeded();
  await delay();
  return (
    readJson<Winner[]>(storageKeys.winners, []).find(
      (winner) => winner.editionId === editionId,
    ) ?? null
  );
}

export async function previewWinner(editionId: string) {
  ensureSeeded();
  await delay();
  return calculateWinner(finalistCandidates(editionId));
}

export async function announceWinner(
  editionId: string,
  actorId: string,
  contestantId?: string,
  reason?: string,
): Promise<Winner> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const editionIndex = editions.findIndex((item) => item.id === editionId);
  if (editionIndex < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const edition = editions[editionIndex]!;
  if (
    edition.status !== "voting_closed" ||
    Date.parse(nowIso()) < Date.parse(edition.votingClosesAt)
  ) {
    throw new AppError("THRESHOLD_NOT_READY", "Voting must close before announcing a winner.");
  }
  if (!(await thresholdAlreadyConfirmed(editionId))) {
    throw new AppError("THRESHOLD_NOT_READY", "Confirm the vote threshold before announcing a winner.");
  }

  const result = calculateWinner(finalistCandidates(editionId));
  let winnerId = result.winnerId;
  let method: Winner["method"] = "votes";
  let tieReason: string | null = null;

  if (result.requiresTieBreak) {
    if (!contestantId || !result.tiedIds.includes(contestantId)) {
      throw new AppError("INVALID_REASON_REQUIRED", "Choose one of the tied finalists.");
    }
    if (!reason || reason.trim().length < 10) {
      throw new AppError("INVALID_REASON_REQUIRED", "Provide a tie-break reason of at least 10 characters.");
    }
    winnerId = contestantId;
    method = "admin_tiebreak";
    tieReason = reason.trim();
  }
  if (!winnerId) throw new AppError("NOT_FOUND", "No eligible winner was found.");

  const winner: Winner = {
    id: createId("win"),
    editionId,
    contestantId: winnerId,
    voteCount: result.maxVotes,
    method,
    reason: tieReason,
    announcedAt: nowIso(),
    announcedBy: actorId,
  };
  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  registrations.forEach((registration) => {
    if (registration.editionId === editionId && registration.contestantId === winnerId) {
      registration.status = "winner";
      registration.updatedAt = nowIso();
    }
  });
  editions[editionIndex] = { ...edition, status: "completed", updatedAt: nowIso() };

  writeJson(storageKeys.winners, [...readJson<Winner[]>(storageKeys.winners, []), winner]);
  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.editions, editions);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: method === "votes" ? "winner.announced" : "winner.tiebreak",
    editionId,
    entityType: "winner",
    entityId: winner.id,
    summary: "Announced the edition winner.",
    metadata: { contestantId: winnerId, voteCount: result.maxVotes, reason: tieReason },
  });
  return winner;
}
