import { countValidVotes } from "@/domain/voting";
import type { Registration, Vote } from "@/types/models";
import { listAudit } from "@/services/auditService";
import { readJson, storageKeys } from "@/services/storage";

export async function thresholdAlreadyConfirmed(editionId: string): Promise<boolean> {
  const audit = await listAudit();
  return audit.some(
    (entry) => entry.editionId === editionId && entry.action === "threshold.confirmed",
  );
}

export function finalistCandidates(editionId: string) {
  const registrations = readJson<Registration[]>(storageKeys.registrations, []).filter(
    (registration) => registration.editionId === editionId && registration.status === "finalist",
  );
  const votes = readJson<Vote[]>(storageKeys.votes, []);
  return registrations.map((registration) => ({
    registration,
    contestantId: registration.contestantId,
    status: registration.status,
    validVotes: countValidVotes(votes, registration.contestantId, editionId),
  }));
}
