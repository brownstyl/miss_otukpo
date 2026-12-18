import { isEligibleForWin } from "@/domain/winner";
import { countValidVotes } from "@/domain/voting";
import { nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { AppError } from "@/types/errors";
import type { ContestantProfile, Edition, Registration, Vote, Winner } from "@/types/models";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

/**
 * One-tap induction: move a finalist from the physical pageant into the Hall of
 * Fame. This writes the same record the vote-based announcement does — a
 * `Winner` plus registration status `winner` — but the admin picks the
 * contestant directly, because the physical event decides the winner rather
 * than the online tally.
 *
 * Rules kept intact: one Winner per edition; the edition is completed; the
 * registration becomes `winner`; the action is audited; nothing is deleted.
 */
export async function inductWinner(
  editionId: string,
  contestantId: string,
  actorId: string,
): Promise<Winner> {
  ensureSeeded();
  await delay();

  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const editionIndex = editions.findIndex((item) => item.id === editionId);
  if (editionIndex < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const edition = editions[editionIndex]!;
  if (edition.status === "voided") {
    throw new AppError("INVALID_TRANSITION", "A voided edition cannot have a winner.");
  }

  const winners = readJson<Winner[]>(storageKeys.winners, []);
  if (winners.some((winner) => winner.editionId === editionId)) {
    throw new AppError("INVALID_TRANSITION", "This edition already has a winner.");
  }

  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  const registration = registrations.find(
    (item) => item.editionId === editionId && item.contestantId === contestantId,
  );
  if (!registration) throw new AppError("NOT_FOUND", "Registration not found for this edition.");
  if (!isEligibleForWin(registration.status)) {
    throw new AppError(
      "INVALID_TRANSITION",
      "Only an active finalist can be inducted into the Hall of Fame.",
    );
  }

  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const profile = profiles.find((item) => item.id === contestantId);
  const votes = readJson<Vote[]>(storageKeys.votes, []);
  const validVotes = countValidVotes(votes, contestantId, editionId);

  const winner: Winner = {
    id: createId("win"),
    editionId,
    contestantId,
    voteCount: validVotes,
    method: "physical_pageant",
    reason: null,
    announcedAt: nowIso(),
    announcedBy: actorId,
  };

  registration.status = "winner";
  registration.updatedAt = nowIso();
  editions[editionIndex] = { ...edition, status: "completed", updatedAt: nowIso() };

  writeJson(storageKeys.winners, [...winners, winner]);
  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.editions, editions);

  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "winner.inducted",
    editionId,
    entityType: "winner",
    entityId: winner.id,
    summary: `Inducted ${profile?.displayName ?? "the winner"} into the Hall of Fame after the physical pageant.`,
    metadata: { contestantId, voteCount: validVotes, method: "physical_pageant" },
  });

  return winner;
}
