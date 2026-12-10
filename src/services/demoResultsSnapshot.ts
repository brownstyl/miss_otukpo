import { createId } from "@/lib/ids";
import { nowIso } from "@/lib/dates";
import type { AuditLogEntry } from "@/types/audit";
import type {
  Edition,
  Payment,
  Refund,
  Registration,
  Vote,
} from "@/types/models";

export function applyResultsSnapshot(input: {
  edition: Edition;
  registrations: Registration[];
  payments: Payment[];
  refunds: Refund[];
  votes: Vote[];
  audit: AuditLogEntry[];
  at: (days: number) => string;
}): Pick<typeof input, "registrations" | "refunds" | "votes" | "audit"> {
  const { edition, payments, at } = input;
  const refunds = [...input.refunds];
  const droppedIds = new Set(["cst_009", "cst_010"]);
  const registrations = input.registrations.map((registration) => {
    if (registration.editionId !== edition.id || !droppedIds.has(registration.contestantId)) {
      return registration;
    }
    const payment = payments.find((item) => item.id === registration.paymentId);
    const refund: Refund = {
      id: createId("ref"),
      paymentId: registration.paymentId ?? "",
      registrationId: registration.id,
      amountMinor: payment?.amountMinor ?? edition.registrationFeeMinor,
      currency: "NGN",
      status: "processed",
      reason: "threshold_dropped",
      createdAt: at(-8),
      processedAt: at(-8),
      note: "Sample threshold-drop refund.",
    };
    refunds.push(refund);
    return {
      ...registration,
      status: "dropped" as const,
      droppedAt: at(-8),
      isCarriedOver: true,
      carriedOverToEditionId: null,
      refundId: refund.id,
      updatedAt: nowIso(),
    };
  });

  const invalidReason = "Sample invalid vote for the results demo.";
  const joyVotes = input.votes
    .filter((vote) => vote.editionId === edition.id && vote.contestantId === "cst_010")
    .slice(0, 2);
  const invalidatedIds = new Set(joyVotes.map((vote) => vote.id));
  const votes = input.votes.map((vote) =>
    invalidatedIds.has(vote.id)
      ? { ...vote, invalidatedAt: at(-2), invalidReason }
      : vote,
  );
  const audit = [...input.audit];

  for (const vote of joyVotes) {
    audit.push({
      id: createId("aud"),
      at: at(-2),
      actorId: "usr_000",
      actorRole: "admin",
      action: "vote.invalidated",
      editionId: edition.id,
      entityType: "vote",
      entityId: vote.id,
      summary: "A sample vote was marked invalid.",
      metadata: { reason: invalidReason, contestantId: vote.contestantId },
    });
  }

  audit.push({
    id: createId("aud"),
    at: at(-8),
    actorId: "usr_000",
    actorRole: "admin",
    action: "threshold.confirmed",
    editionId: edition.id,
    entityType: "edition",
    entityId: edition.id,
    summary: "Confirmed the demo threshold eliminations.",
    metadata: {
      threshold: edition.minimumVotes,
      droppedIds: ["cst_009", "cst_010"],
      refundPolicy: edition.thresholdDropRefundPolicy,
    },
  });

  return { registrations, refunds, votes, audit };
}
