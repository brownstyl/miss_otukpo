import { createId } from "@/lib/ids";
import { nowIso, isWithinWindow } from "@/lib/dates";
import { AppError } from "@/types/errors";
import type { Edition, Payment, Refund, Registration } from "@/types/models";
import type { MockPaymentInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { assertTransition } from "@/domain/registrationStateMachine";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export async function payForRegistration(
  input: MockPaymentInput,
  actorId: string | null,
): Promise<{ registration: Registration; payment: Payment }> {
  ensureSeeded();
  await delay();
  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  const index = registrations.findIndex((registration) => registration.id === input.registrationId);
  if (index < 0) throw new AppError("NOT_FOUND", "Registration not found.");
  const registration = registrations[index]!;
  if (registration.status !== "draft") {
    throw new AppError("ALREADY_REGISTERED", "This registration has already been paid.");
  }

  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const edition = editions.find((item) => item.id === registration.editionId);
  const now = nowIso();
  if (
    !edition ||
    edition.status !== "registration_open" ||
    !isWithinWindow(now, edition.registrationOpensAt, edition.registrationClosesAt)
  ) {
    throw new AppError("REGISTRATION_CLOSED", "Registration is not open for this edition.");
  }
  if (input.amountMinor !== edition.registrationFeeMinor) {
    throw new AppError("AUTH_INVALID", "Payment amount does not match the edition fee.");
  }

  // The documented lifecycle is draft -> paid -> registered; a successful mock
  // payment performs both transitions in one call and persists the final state.
  assertTransition(registration.status, "paid");
  assertTransition("paid", "registered");

  const payment: Payment = {
    id: createId("pay"),
    registrationId: registration.id,
    editionId: edition.id,
    amountMinor: input.amountMinor,
    currency: "NGN",
    status: "paid",
    provider: "mock",
    reference: `MOCK-${Date.now().toString(36).toUpperCase()}`,
    createdAt: now,
    paidAt: now,
  };
  const updated: Registration = {
    ...registration,
    status: "registered",
    paymentId: payment.id,
    paidAt: now,
    registeredAt: now,
    updatedAt: now,
  };
  registrations[index] = updated;
  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.payments, [...readJson<Payment[]>(storageKeys.payments, []), payment]);

  await appendAudit({
    actorId,
    actorRole: actorId ? "contestant" : "system",
    action: "registration.paid",
    editionId: edition.id,
    entityType: "registration",
    entityId: registration.id,
    summary: "Mock registration payment completed.",
    metadata: { amountMinor: payment.amountMinor, paymentId: payment.id },
  });

  return { registration: updated, payment };
}

export async function getPaymentForRegistration(
  registrationId: string,
): Promise<Payment | null> {
  ensureSeeded();
  await delay();
  return (
    readJson<Payment[]>(storageKeys.payments, []).find(
      (payment) => payment.registrationId === registrationId,
    ) ?? null
  );
}

export async function getRefundForRegistration(registrationId: string): Promise<Refund | null> {
  ensureSeeded();
  await delay();
  return (
    readJson<Refund[]>(storageKeys.refunds, []).find(
      (refund) => refund.registrationId === registrationId,
    ) ?? null
  );
}
