import { isWithinWindow, nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { commitSeed, verifySeedCommitment } from "@/domain/draw";
import { assertValidEdition } from "@/domain/editionValidation";
import { nextDrawSeed } from "@/services/demoSettings";
import { AppError } from "@/types/errors";
import type { Edition, EditionId } from "@/types/models";
import type { EditionInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export function registrationIsOpen(edition: Edition, now = nowIso()): boolean {
  return edition.status === "registration_open" && isWithinWindow(now, edition.registrationOpensAt, edition.registrationClosesAt);
}

export function votingIsOpen(edition: Edition, now = nowIso()): boolean {
  return edition.status === "voting_open" && isWithinWindow(now, edition.votingOpensAt, edition.votingClosesAt);
}

export async function listEditions(): Promise<Edition[]> {
  ensureSeeded();
  await delay();
  return readJson<Edition[]>(storageKeys.editions, []).sort((a, b) => b.year - a.year);
}

export async function getCurrentEdition(): Promise<Edition | null> {
  ensureSeeded();
  await delay();
  return readJson<Edition[]>(storageKeys.editions, []).find((edition) => edition.isCurrent) ?? null;
}

export async function getEdition(id: EditionId): Promise<Edition> {
  ensureSeeded();
  await delay();
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.id === id);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");
  return edition;
}

export async function createEdition(input: EditionInput, actorId: string): Promise<Edition> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  // Contract (docs/04): at most one current edition, and creating a new draft
  // must never replace an existing current one. The form can supply isCurrent,
  // so the service enforces the invariant instead of trusting the caller.
  const hasCurrent = editions.some((item) => item.isCurrent);
  const isCurrent = !hasCurrent && input.isCurrent === true;
  const edition: Edition = {
    ...input,
    id: createId("edt"),
    isCurrent,
    drawCommitment: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  if (edition.status !== "draft") {
    throw new AppError("INVALID_TRANSITION", "New editions must start in draft.");
  }
  const next = editions.map((item) => (edition.isCurrent ? { ...item, isCurrent: false } : item));
  assertValidEdition(edition, undefined, Date.now());
  writeJson(storageKeys.editions, [...next, edition]);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "edition.created",
    editionId: edition.id,
    entityType: "edition",
    entityId: edition.id,
    summary: `Created ${edition.name}.`,
  });
  return edition;
}

export async function updateEdition(
  id: EditionId,
  input: Partial<EditionInput>,
  actorId: string,
): Promise<Edition> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const index = editions.findIndex((edition) => edition.id === id);
  if (index < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const previous = editions[index]!;
  if (input.status !== undefined && input.status !== previous.status) {
    throw new AppError(
      "INVALID_TRANSITION",
      "Use the phase transition control to change an edition status.",
    );
  }
  const updated: Edition = {
    ...previous,
    ...input,
    isCurrent: input.isCurrent ?? previous.isCurrent,
    updatedAt: nowIso(),
  };
  const next = editions.map((edition) => {
    if (edition.id === id) return updated;
    return updated.isCurrent ? { ...edition, isCurrent: false } : edition;
  });
  if (!updated.isCurrent && previous.isCurrent) {
    throw new AppError("INVALID_INPUT", "Exactly one edition must remain current.");
  }
  assertValidEdition(updated, previous, Date.now());
  writeJson(storageKeys.editions, next);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "edition.updated",
    editionId: id,
    entityType: "edition",
    entityId: id,
    summary: `Updated ${updated.name}.`,
    metadata: { fields: Object.keys(input) },
  });
  return updated;
}

export async function publishDrawCommitment(id: EditionId, actorId: string): Promise<Edition> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const index = editions.findIndex((edition) => edition.id === id);
  if (index < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const edition = editions[index]!;
  if (edition.drawCommitment) {
    throw new AppError("DRAW_NOT_ALLOWED", "A draw commitment has already been published.");
  }
  if (
    edition.status !== "registration_open" ||
    Date.parse(nowIso()) >= Date.parse(edition.registrationClosesAt)
  ) {
    throw new AppError(
      "DRAW_NOT_ALLOWED",
      "The draw commitment must be published while registration is open.",
    );
  }
  const seed = nextDrawSeed();
  const audit = await appendAudit({
    actorId,
    actorRole: "admin",
    action: "draw.commitment",
    editionId: id,
    entityType: "edition",
    entityId: id,
    summary: "Published the draw seed hash.",
    metadata: { seedHash: commitSeed(seed) },
  });
  const pendingSeeds = readJson<Record<string, number>>(storageKeys.drawSeeds, {});
  writeJson(storageKeys.drawSeeds, { ...pendingSeeds, [id]: seed });
  const updated: Edition = {
    ...edition,
    drawCommitment: {
      seedHash: commitSeed(seed),
      committedAt: nowIso(),
      revealedSeed: null,
      revealedAt: null,
      auditEntryId: audit.id,
    },
    updatedAt: nowIso(),
  };
  editions[index] = updated;
  writeJson(storageKeys.editions, editions);
  return updated;
}

export function verifyCommitment(seed: number, edition: Edition): boolean {
  if (!edition.drawCommitment) return false;
  return verifySeedCommitment(seed, edition.drawCommitment.seedHash);
}
