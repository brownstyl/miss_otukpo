import { createId } from "@/lib/ids";
import { isWithinWindow, nowIso } from "@/lib/dates";
import { AppError } from "@/types/errors";
import type { ContestantProfile, Edition, Registration } from "@/types/models";
import type { RegisterInput, RegistrationExitInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { canBeWithdrawnOrDisqualified } from "@/domain/registrationStateMachine";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export async function listRegistrations(editionId: string): Promise<Registration[]> {
  ensureSeeded();
  await delay();
  return readJson<Registration[]>(storageKeys.registrations, []).filter(
    (registration) => registration.editionId === editionId,
  );
}

export async function getMyRegistration(
  editionId: string,
  contestantId: string,
): Promise<Registration | null> {
  ensureSeeded();
  await delay();
  return (
    readJson<Registration[]>(storageKeys.registrations, []).find(
      (registration) =>
        registration.editionId === editionId && registration.contestantId === contestantId,
    ) ?? null
  );
}

export async function registerForEdition(input: RegisterInput): Promise<Registration> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const edition = editions.find((item) => item.id === input.editionId);
  const now = nowIso();
  if (
    !edition ||
    edition.status !== "registration_open" ||
    !isWithinWindow(now, edition.registrationOpensAt, edition.registrationClosesAt)
  ) {
    throw new AppError("REGISTRATION_CLOSED", "Registration is not open for this edition.");
  }

  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const profile = profiles.find((item) => item.id === input.contestantId);
  if (!profile?.isPublished) {
    throw new AppError("NOT_FOUND", "Publish your profile before registering.");
  }

  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  if (
    registrations.some(
      (registration) =>
        registration.editionId === input.editionId &&
        registration.contestantId === input.contestantId,
    )
  ) {
    throw new AppError("ALREADY_REGISTERED", "You already have a registration for this edition.");
  }

  const registration: Registration = {
    id: createId("reg"),
    editionId: input.editionId,
    contestantId: input.contestantId,
    status: "draft",
    paymentId: null,
    refundId: null,
    registeredAt: null,
    paidAt: null,
    selectedAt: null,
    droppedAt: null,
    carriedOverToEditionId: null,
    isCarriedOver: false,
    drawBatchId: null,
    statusReason: null,
    createdAt: now,
    updatedAt: now,
  };
  writeJson(storageKeys.registrations, [...registrations, registration]);
  return registration;
}

export async function exitRegistration(
  input: RegistrationExitInput,
  actorId: string,
): Promise<Registration> {
  ensureSeeded();
  await delay();
  if (input.reason.trim().length < 10) {
    throw new AppError("INVALID_REASON_REQUIRED", "Provide a reason of at least 10 characters.");
  }
  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  const index = registrations.findIndex((registration) => registration.id === input.registrationId);
  if (index < 0) throw new AppError("NOT_FOUND", "Registration not found.");
  const registration = registrations[index]!;
  if (!canBeWithdrawnOrDisqualified(registration.status)) {
    throw new AppError("INVALID_TRANSITION", "This registration cannot be withdrawn or disqualified.");
  }
  const updated: Registration = {
    ...registration,
    status: input.status,
    statusReason: input.reason.trim(),
    updatedAt: nowIso(),
  };
  registrations[index] = updated;
  writeJson(storageKeys.registrations, registrations);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: input.status === "withdrawn" ? "registration.withdrawn" : "registration.disqualified",
    editionId: registration.editionId,
    entityType: "registration",
    entityId: registration.id,
    summary: `Registration marked ${input.status}.`,
    metadata: { reason: input.reason.trim() },
  });
  return updated;
}
