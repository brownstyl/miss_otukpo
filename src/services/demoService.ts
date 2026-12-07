import { commitSeed } from "@/domain/draw";
import { createId } from "@/lib/ids";
import { nowIso } from "@/lib/dates";
import { SAMPLE_SEED } from "@/mocks/seedUtils";
import { ensureSeeded } from "@/mocks/seed";
import { delay } from "@/services/delay";
import { readJson, resetStorage, storageKeys, writeJson } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import type {
  ContestantProfile,
  Edition,
  Payment,
  Refund,
  Registration,
  User,
  VoterVerification,
  Vote,
} from "@/types/models";
import type { DemoPhase } from "@/types/views";

const DAY = 86_400_000;

interface StoredSession {
  userId: string;
  role: "contestant" | "admin";
  isDemo: boolean;
}

function at(days: number): string {
  return new Date(Date.now() + days * DAY).toISOString();
}

function isCurrentProfile(profile: ContestantProfile): boolean {
  const value = Number(profile.id.split("_")[1]);
  return Number.isInteger(value) && value >= 1 && value <= 14;
}

function seedBase(): void {
  const session = readJson<StoredSession | null>(storageKeys.session, null);
  resetStorage();
  ensureSeeded();
  if (!session) return;
  const users = readJson<User[]>(storageKeys.users, []);
  if (users.some((user) => user.id === session.userId)) {
    writeJson<StoredSession>(storageKeys.session, session);
  }
}

function phaseAudit(edition: Edition, phase: DemoPhase): AuditLogEntry {
  return {
    id: createId("aud"),
    at: nowIso(),
    actorId: null,
    actorRole: "demo",
    action: "demo.phase_jump",
    editionId: edition.id,
    entityType: "edition",
    entityId: edition.id,
    summary: `Loaded the ${phase.replace(/_/g, " ")} demo snapshot.`,
    metadata: { phase },
  };
}

/**
 * Loads a complete demo snapshot. The snapshot is rebuilt from the seeded
 * Voting data and then adjusted so dates, statuses, refunds, votes and audit
 * entries stay internally consistent.
 */
export async function loadSnapshot(phase: DemoPhase): Promise<void> {
  await delay();
  seedBase();

  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const editionIndex = editions.findIndex((edition) => edition.isCurrent);
  if (editionIndex < 0) throw new Error("No current edition to load.");

  const base = editions[editionIndex]!;
  let edition: Edition = { ...base, updatedAt: nowIso() };
  let registrations = readJson<Registration[]>(storageKeys.registrations, []);
  let payments = readJson<Payment[]>(storageKeys.payments, []);
  let profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  let refunds = readJson<Refund[]>(storageKeys.refunds, []);
  let votes = readJson<Vote[]>(storageKeys.votes, []);
  let verifications = readJson<VoterVerification[]>(storageKeys.verifications, []);
  let audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
  const drawSeeds = readJson<Record<string, number>>(storageKeys.drawSeeds, {});
  const nextSeeds = { ...drawSeeds };

  const resetRegistrations = (paidAt: string) =>
    registrations.map((registration) =>
      registration.editionId === edition.id
        ? {
            ...registration,
            status: "registered" as const,
            refundId: null,
            selectedAt: null,
            droppedAt: null,
            carriedOverToEditionId: null,
            isCarriedOver: false,
            drawBatchId: null,
            statusReason: null,
            registeredAt: paidAt,
            paidAt,
            updatedAt: nowIso(),
          }
        : registration,
    );

  const resetPayments = (paidAt: string) =>
    payments.map((payment) =>
      payment.editionId === edition.id
        ? { ...payment, createdAt: paidAt, paidAt }
        : payment,
    );

  const publishCurrentProfiles = (unpublishedId?: string) =>
    profiles.map((profile) =>
      isCurrentProfile(profile)
        ? { ...profile, isPublished: profile.id !== unpublishedId, updatedAt: nowIso() }
        : profile,
    );

  if (phase === "registration_open") {
    edition = {
      ...edition,
      status: "registration_open",
      registrationOpensAt: at(-7),
      registrationClosesAt: at(35),
      votingOpensAt: at(42),
      votingClosesAt: at(63),
      contestDate: at(70),
      drawCommitment: null,
    };
    registrations = resetRegistrations(at(-6));
    payments = resetPayments(at(-6));
    profiles = publishCurrentProfiles("cst_014");
    refunds = [];
    votes = [];
    verifications = [];
    audit = [];
    delete nextSeeds[edition.id];
  } else if (phase === "registration_closed") {
    const commitmentId = createId("aud");
    const seedHash = commitSeed(SAMPLE_SEED);
    edition = {
      ...edition,
      status: "registration_closed",
      registrationOpensAt: at(-49),
      registrationClosesAt: at(-7),
      votingOpensAt: at(1),
      votingClosesAt: at(22),
      contestDate: at(29),
      drawCommitment: {
        seedHash,
        committedAt: at(-8),
        revealedSeed: null,
        revealedAt: null,
        auditEntryId: commitmentId,
      },
    };
    registrations = resetRegistrations(at(-48));
    payments = resetPayments(at(-48));
    profiles = publishCurrentProfiles();
    refunds = [];
    votes = [];
    verifications = [];
    audit = [
      {
        id: commitmentId,
        at: at(-8),
        actorId: "usr_000",
        actorRole: "admin",
        action: "draw.commitment",
        editionId: edition.id,
        entityType: "edition",
        entityId: edition.id,
        summary: "Published the demo draw commitment.",
        metadata: { seedHash },
      },
    ];
    nextSeeds[edition.id] = SAMPLE_SEED;
  } else if (phase === "results") {
    edition = {
      ...edition,
      status: "voting_closed",
      registrationOpensAt: at(-72),
      registrationClosesAt: at(-30),
      votingOpensAt: at(-29),
      votingClosesAt: at(-8),
      contestDate: at(5),
      drawCommitment: edition.drawCommitment
        ? {
            ...edition.drawCommitment,
            committedAt: at(-33),
            revealedAt: at(-30),
            revealedSeed: String(SAMPLE_SEED),
          }
        : edition.drawCommitment,
    };
    profiles = publishCurrentProfiles();
    const droppedIds = new Set(["cst_009", "cst_010"]);

    registrations = registrations.map((registration) => {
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
    const joyVotes = votes
      .filter((vote) => vote.editionId === edition.id && vote.contestantId === "cst_010")
      .slice(0, 2);
    const invalidatedIds = new Set(joyVotes.map((vote) => vote.id));
    votes = votes.map((vote) =>
      invalidatedIds.has(vote.id)
        ? {
            ...vote,
            invalidatedAt: at(-2),
            invalidReason,
          }
        : vote,
    );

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
  }

  audit = [...audit, phaseAudit(edition, phase)];
  const nextEditions = editions.map((item, index) => (index === editionIndex ? edition : item));

  writeJson(storageKeys.editions, nextEditions);
  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.payments, payments);
  writeJson(storageKeys.profiles, profiles);
  writeJson(storageKeys.refunds, refunds);
  writeJson(storageKeys.votes, votes);
  writeJson(storageKeys.verifications, verifications);
  writeJson(storageKeys.audit, audit);
  writeJson(storageKeys.drawSeeds, nextSeeds);
}

/** Clears the prototype namespace, reseeds the default Voting snapshot, and signs out. */
export async function resetDemoData(): Promise<void> {
  await delay();
  resetStorage();
  ensureSeeded();
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.isCurrent);
  const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
  audit.push({
    id: createId("aud"),
    at: nowIso(),
    actorId: null,
    actorRole: "demo",
    action: "demo.reset",
    editionId: edition?.id ?? null,
    entityType: "edition",
    entityId: edition?.id ?? "demo",
    summary: "Reset the demo data to the default Voting snapshot.",
    metadata: {},
  });
  writeJson(storageKeys.audit, audit);
}
