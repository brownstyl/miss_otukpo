import { nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { seedToHex } from "@/lib/seededRng";
import { nextDrawSeed } from "@/services/demoSettings";
import { assertDrawAllowed, selectFinalistsBySeed, verifySeedCommitment } from "@/domain/draw";
import { AppError } from "@/types/errors";
import type { Edition, EditionId, Payment, Refund, Registration } from "@/types/models";
import type { DrawResult } from "@/domain/draw";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit, listAudit } from "@/services/auditService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export interface DrawOutcome {
  edition: Edition;
  result: DrawResult;
  refundsCreated: number;
}

function readCommittedSeed(editionId: EditionId): number | null {
  const seeds = readJson<Record<string, number>>(storageKeys.drawSeeds, {});
  return seeds[editionId] ?? null;
}

export async function runDraw(
  editionId: EditionId,
  actorId: string,
  overrideReason?: string,
): Promise<DrawOutcome> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const editionIndex = editions.findIndex((edition) => edition.id === editionId);
  if (editionIndex < 0) throw new AppError("NOT_FOUND", "Edition not found.");
  const edition = editions[editionIndex]!;
  const audit = await listAudit();
  const drawRuns = audit.filter(
    (entry) => entry.editionId === editionId && ["draw.run", "draw.override"].includes(entry.action),
  ).length;
  const overrideCount = audit.filter(
    (entry) => entry.editionId === editionId && entry.action === "draw.override",
  ).length;

  assertDrawAllowed({
    editionStatus: edition.status,
    now: nowIso(),
    registrationClosesAt: edition.registrationClosesAt,
    drawRuns,
    overrideCount,
  });

  const isOverride = drawRuns > 0;
  const reason = overrideReason?.trim() ?? "";
  if (isOverride && reason.length < 10) {
    throw new AppError("INVALID_REASON_REQUIRED", "An override needs a reason of at least 10 characters.");
  }

  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  const payments = readJson<Payment[]>(storageKeys.payments, []);
  const refunds = readJson<Refund[]>(storageKeys.refunds, []);

  if (isOverride) {
    registrations.forEach((registration) => {
      if (registration.editionId !== editionId) return;
      if (["selected", "finalist"].includes(registration.status)) {
        registration.status = "registered";
        registration.selectedAt = null;
      }
      if (registration.status === "not_selected" && registration.refundId) {
        const refund = refunds.find((item) => item.id === registration.refundId);
        if (refund) refund.status = "reversed";
        registration.status = "registered";
        registration.refundId = null;
      }
    });
  }

  const candidates = registrations.filter(
    (registration) => registration.editionId === editionId && ["paid", "registered"].includes(registration.status),
  );
  if (candidates.length === 0) {
    throw new AppError("DRAW_NOT_ALLOWED", "There are no paid registrations to draw from.");
  }

  let seed: number | null = null;
  if (edition.drawTransparencyMode !== "committed_hash") {
    seed = nextDrawSeed();
  } else {
    if (!edition.drawCommitment) {
      throw new AppError("DRAW_COMMITMENT_MISSING", "Publish the draw commitment before running the draw.");
    }
    seed = edition.drawCommitment.revealedSeed
      ? Number(edition.drawCommitment.revealedSeed)
      : readCommittedSeed(editionId);
    if (seed === null || !verifySeedCommitment(seed, edition.drawCommitment.seedHash)) {
      throw new AppError("DRAW_COMMITMENT_INVALID", "The revealed seed does not match the published commitment.");
    }
  }

  const result = selectFinalistsBySeed({
    candidateIds: candidates.map((registration) => registration.id),
    finalistTarget: edition.finalistTarget,
    seed,
  });

  const selected = new Set(result.selectedIds);
  const notSelected = new Set(result.notSelectedIds);
  const auditSeed = result.drawNeeded ? seed : null;
  let refundsCreated = 0;

  registrations.forEach((registration) => {
    if (registration.editionId !== editionId) return;
    if (selected.has(registration.id)) {
      registration.status = "finalist";
      registration.selectedAt = nowIso();
      registration.drawBatchId = `drw_${drawRuns + 1}`;
    } else if (notSelected.has(registration.id)) {
      registration.status = "not_selected";
      const payment = payments.find((item) => item.id === registration.paymentId);
      if (payment && !registration.refundId) {
        const refund: Refund = {
          id: createId("ref"),
          paymentId: payment.id,
          registrationId: registration.id,
          amountMinor: payment.amountMinor,
          currency: "NGN",
          status: "processed",
          reason: "not_selected",
          createdAt: nowIso(),
          processedAt: nowIso(),
          note: "Mock full refund for a non-selected registration.",
        };
        refunds.push(refund);
        registration.refundId = refund.id;
        refundsCreated += 1;
      }
    }
    registration.updatedAt = nowIso();
  });

  const updatedEdition: Edition = {
    ...edition,
    drawCommitment:
      edition.drawCommitment && result.drawNeeded && seed !== null
        ? {
            ...edition.drawCommitment,
            revealedSeed: String(seed),
            revealedAt: edition.drawCommitment.revealedAt ?? nowIso(),
          }
        : edition.drawCommitment,
    updatedAt: nowIso(),
  };
  editions[editionIndex] = updatedEdition;

  await appendAudit({
    actorId,
    actorRole: "admin",
    action: isOverride ? "draw.override" : "draw.run",
    editionId,
    entityType: "edition",
    entityId: editionId,
    summary: isOverride ? "Re-ran the draw with the single allowed override." : "Ran the finalist draw.",
    metadata: {
      seed: auditSeed,
      seedHex: auditSeed === null ? null : seedToHex(auditSeed),
      seedHash: edition.drawCommitment?.seedHash ?? null,
      commitmentVerified:
        result.drawNeeded && edition.drawTransparencyMode === "committed_hash" ? true : null,
      drawNeeded: result.drawNeeded,
      drawNumber: drawRuns + 1,
      overrideNumber: isOverride ? 1 : 0,
      reason: isOverride ? reason : null,
      finalistTarget: edition.finalistTarget,
      candidateIds: result.orderedCandidateIds,
      selectedIds: result.selectedIds,
      notSelectedIds: result.notSelectedIds,
      algorithm: "mulberry32+fisher-yates",
    },
  });

  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.refunds, refunds);
  writeJson(storageKeys.editions, editions);
  return { edition: updatedEdition, result, refundsCreated };
}
