import { commitSeed } from "@/domain/draw";
import { createId } from "@/lib/ids";
import { nowIso } from "@/lib/dates";
import { SAMPLE_SEED } from "@/mocks/seedUtils";
import { applyResultsSnapshot } from "@/services/demoResultsSnapshot";
import {
  at,
  publishCurrentProfiles,
  resetPayments,
  resetRegistrations,
} from "@/services/demoSnapshotHelpers";
import { ensureSeeded } from "@/services/seedService";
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

interface StoredSession {
  userId: string;
  role: "contestant" | "admin";
  isDemo: boolean;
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
  const nextSeeds = {
    ...readJson<Record<string, number>>(storageKeys.drawSeeds, {}),
  };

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
    registrations = resetRegistrations(registrations, edition.id, at(-6));
    payments = resetPayments(payments, edition.id, at(-6));
    profiles = publishCurrentProfiles(profiles, "cst_014");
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
    registrations = resetRegistrations(registrations, edition.id, at(-48));
    payments = resetPayments(payments, edition.id, at(-48));
    profiles = publishCurrentProfiles(profiles);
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
    profiles = publishCurrentProfiles(profiles);
    const result = applyResultsSnapshot({
      edition,
      registrations,
      payments,
      refunds,
      votes,
      audit,
      at,
    });
    registrations = result.registrations;
    refunds = result.refunds;
    votes = result.votes;
    audit = result.audit;
  }

  audit = [...audit, phaseAudit(edition, phase)];
  const nextEditions = editions.map((item, index) =>
    index === editionIndex ? edition : item,
  );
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
