import { nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { evaluateThreshold, isValidLoweredThreshold } from "@/domain/threshold";
import { refundForThresholdDrop } from "@/domain/refunds";
import { AppError } from "@/types/errors";
import type { Edition, Payment, Refund, Registration } from "@/types/models";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { finalistCandidates, thresholdAlreadyConfirmed } from "@/services/resultsHelpers";
import { readJson, storageKeys, writeJson } from "@/services/storage";

function assertVotingClosed(
  edition: Edition,
  message = "Voting must close before the threshold is evaluated.",
): void {
  if (
    edition.status !== "voting_closed" ||
    Date.parse(nowIso()) < Date.parse(edition.votingClosesAt)
  ) {
    throw new AppError("THRESHOLD_NOT_READY", message);
  }
}

export async function previewThreshold(editionId: string) {
  ensureSeeded();
  await delay();
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.id === editionId);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");
  assertVotingClosed(edition);
  return evaluateThreshold(finalistCandidates(editionId), edition.minimumVotes);
}

export async function confirmThreshold(editionId: string, actorId: string) {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const editionIndex = editions.findIndex((item) => item.id === editionId);
  if (editionIndex < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const edition = editions[editionIndex]!;
  assertVotingClosed(edition, "Voting must close before confirming the threshold.");
  if (await thresholdAlreadyConfirmed(editionId)) {
    throw new AppError("THRESHOLD_NOT_READY", "The threshold has already been confirmed.");
  }

  const result = evaluateThreshold(finalistCandidates(editionId), edition.minimumVotes);
  if (result.noQualifier) return { applied: false, result };

  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  const payments = readJson<Payment[]>(storageKeys.payments, []);
  const refunds = readJson<Refund[]>(storageKeys.refunds, []);
  const nextEdition = editions
    .filter((item) => item.year > edition.year)
    .sort((a, b) => a.year - b.year)[0];
  const droppedIds = new Set(result.dropped.map((candidate) => candidate.contestantId));

  registrations.forEach((registration) => {
    if (registration.editionId !== editionId || !droppedIds.has(registration.contestantId)) return;
    registration.status = "dropped";
    registration.droppedAt = nowIso();
    registration.isCarriedOver = true;
    registration.carriedOverToEditionId = nextEdition?.id ?? null;
    registration.updatedAt = nowIso();

    const payment = payments.find((item) => item.id === registration.paymentId);
    if (!payment) return;
    const decision = refundForThresholdDrop(payment.amountMinor, edition.thresholdDropRefundPolicy);
    if (decision.amountMinor <= 0 || !decision.status || !decision.reason) return;
    const refund: Refund = {
      id: createId("ref"),
      paymentId: payment.id,
      registrationId: registration.id,
      amountMinor: decision.amountMinor,
      currency: "NGN",
      status: decision.status,
      reason: decision.reason,
      createdAt: nowIso(),
      processedAt: nowIso(),
      note: "Mock threshold-drop refund.",
    };
    refunds.push(refund);
    registration.refundId = refund.id;
  });

  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "threshold.confirmed",
    editionId,
    entityType: "edition",
    entityId: editionId,
    summary: "Confirmed finalists below the minimum vote threshold.",
    metadata: {
      threshold: edition.minimumVotes,
      droppedIds: result.dropped.map((candidate) => candidate.contestantId),
      refundPolicy: edition.thresholdDropRefundPolicy,
    },
  });

  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.refunds, refunds);
  return { applied: true, result };
}

export async function resolveNoQualifier(
  editionId: string,
  input: {
    resolution: Edition["noQualifierResolution"];
    reason: string;
    newThreshold?: number;
    newVotingClosesAt?: string;
  },
  actorId: string,
) {
  ensureSeeded();
  await delay();
  if (input.reason.trim().length < 10) {
    throw new AppError("INVALID_REASON_REQUIRED", "Provide a reason of at least 10 characters.");
  }
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const index = editions.findIndex((item) => item.id === editionId);
  if (index < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const edition = editions[index]!;
  assertVotingClosed(edition, "Resolve the no-qualifier state only after voting closes.");
  const preview = evaluateThreshold(finalistCandidates(editionId), edition.minimumVotes);
  if (!preview.noQualifier) {
    throw new AppError("THRESHOLD_NOT_READY", "At least one finalist meets the threshold.");
  }
  const highest = Math.max(
    0,
    ...finalistCandidates(editionId).map((candidate) => candidate.validVotes),
  );

  let updated: Edition;
  let action: "threshold.lowered" | "voting.extended" | "edition.voided";
  if (input.resolution === "lower_threshold") {
    if (input.newThreshold === undefined || !isValidLoweredThreshold(input.newThreshold, highest)) {
      throw new AppError("INVALID_REASON_REQUIRED", "Enter a threshold between 0 and the highest vote count.");
    }
    updated = { ...edition, minimumVotes: input.newThreshold, updatedAt: nowIso() };
    action = "threshold.lowered";
  } else if (input.resolution === "extend_voting") {
    if (!input.newVotingClosesAt || Date.parse(input.newVotingClosesAt) <= Date.now()) {
      throw new AppError("INVALID_REASON_REQUIRED", "Choose a future voting close date.");
    }
    updated = {
      ...edition,
      votingClosesAt: input.newVotingClosesAt,
      status: "voting_open",
      updatedAt: nowIso(),
    };
    action = "voting.extended";
  } else {
    updated = { ...edition, status: "voided", updatedAt: nowIso() };
    action = "edition.voided";
  }

  editions[index] = updated;
  writeJson(storageKeys.editions, editions);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action,
    editionId,
    entityType: "edition",
    entityId: editionId,
    summary: `Resolved the no-qualifier state: ${input.resolution}.`,
    metadata: {
      reason: input.reason.trim(),
      newThreshold: input.newThreshold ?? null,
      newVotingClosesAt: input.newVotingClosesAt ?? null,
    },
  });
  return updated;
}
