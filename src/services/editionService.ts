import { isWithinWindow, nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { commitSeed, verifySeedCommitment } from "@/domain/draw";
import { nextDrawSeed } from "@/services/demoSettings";
import { AppError } from "@/types/errors";
import type { Edition, EditionId } from "@/types/models";
import type { EditionInput } from "@/types/inputs";
import { ensureSeeded } from "@/mocks/seed";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export function registrationIsOpen(edition: Edition, now = nowIso()): boolean {
  return edition.status === "registration_open" && isWithinWindow(now, edition.registrationOpensAt, edition.registrationClosesAt);
}

export function votingIsOpen(edition: Edition, now = nowIso()): boolean {
  return edition.status === "voting_open" && isWithinWindow(now, edition.votingOpensAt, edition.votingClosesAt);
}

function assertValidEdition(edition: Edition, previous?: Edition): void {
  const currentYear = new Date().getFullYear();
  if (edition.year < currentYear) {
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
  const dates = dateFields.map((field) => edition[field]);
  if (dates.some((date) => Number.isNaN(Date.parse(date)))) {
    throw new AppError("INVALID_INPUT", "Every edition date must be a valid date.");
  }
  if (Date.parse(edition.registrationClosesAt) <= Date.parse(edition.registrationOpensAt)) {
    throw new AppError("INVALID_INPUT", "Registration must close after it opens.");
  }
  if (Date.parse(edition.votingClosesAt) <= Date.parse(edition.votingOpensAt)) {
    throw new AppError("INVALID_INPUT", "Voting must close after it opens.");
  }
  if (edition.status === "draft" && Date.parse(edition.registrationClosesAt) < Date.now()) {
    throw new AppError(
      "INVALID_INPUT",
      "A draft edition cannot have a registration window in the past.",
    );
  }
  if (edition.status === "draft" && Date.parse(edition.contestDate) < Date.now()) {
    throw new AppError(
      "INVALID_INPUT",
      "A draft edition cannot be set entirely in the past.",
    );
  }

  if (!previous) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (dateFields.some((field) => Date.parse(edition[field]) < startOfToday.getTime())) {
      throw new AppError("INVALID_INPUT", "A new edition cannot start with dates in the past.");
    }
    return;
  }

  for (const field of dateFields) {
    if (
      edition[field] !== previous[field] &&
      Date.parse(edition[field]) < Date.now()
    ) {
      throw new AppError(
        "INVALID_INPUT",
        `The ${dateLabels[field]} cannot be moved into the past.`,
      );
    }
  }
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
  const edition: Edition = {
    ...input,
    id: createId("edt"),
    isCurrent: input.isCurrent ?? false,
    drawCommitment: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  const next = editions.map((item) => (edition.isCurrent ? { ...item, isCurrent: false } : item));
  assertValidEdition(edition);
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
  assertValidEdition(updated, previous);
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
