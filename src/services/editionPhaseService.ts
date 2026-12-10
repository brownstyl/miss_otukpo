import { availableEditionTransitions } from "@/domain/editionLifecycle";
import type { ManualEditionTransition } from "@/domain/editionLifecycle";
import { nowIso } from "@/lib/dates";
import { AppError } from "@/types/errors";
import type { AuditLogEntry } from "@/types/audit";
import type { Edition, EditionId } from "@/types/models";
import { appendAudit } from "@/services/auditService";
import { delay } from "@/services/delay";
import { ensureSeeded } from "@/services/seedService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

function readEditionAndDrawState(id: EditionId): {
  editions: Edition[];
  edition: Edition;
  hasDrawRun: boolean;
} {
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const edition = editions.find((item) => item.id === id);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");
  const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
  const hasDrawRun = audit.some(
    (entry) =>
      entry.editionId === id &&
      (entry.action === "draw.run" || entry.action === "draw.override"),
  );
  return { editions, edition, hasDrawRun };
}

export async function getAvailableEditionTransitions(
  id: EditionId,
): Promise<ManualEditionTransition[]> {
  ensureSeeded();
  await delay();
  const { edition, hasDrawRun } = readEditionAndDrawState(id);
  return availableEditionTransitions(edition, nowIso(), hasDrawRun);
}

export async function transitionEdition(
  id: EditionId,
  status: ManualEditionTransition,
  actorId: string,
): Promise<Edition> {
  ensureSeeded();
  await delay();
  const { editions, edition, hasDrawRun } = readEditionAndDrawState(id);
  if (!availableEditionTransitions(edition, nowIso(), hasDrawRun).includes(status)) {
    throw new AppError(
      "INVALID_TRANSITION",
      "This phase cannot be selected until its date and prerequisite conditions are met.",
    );
  }
  const updated: Edition = { ...edition, status, updatedAt: nowIso() };
  const index = editions.findIndex((item) => item.id === id);
  editions[index] = updated;
  writeJson(storageKeys.editions, editions);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "edition.phase_changed",
    editionId: id,
    entityType: "edition",
    entityId: id,
    summary: `Changed ${edition.name} from ${edition.status.replace(/_/g, " ")} to ${status.replace(/_/g, " ")}.`,
    metadata: { from: edition.status, to: status },
  });
  return updated;
}
