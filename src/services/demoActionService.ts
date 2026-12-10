import { addMinutes, isWithinWindow, nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { sha256Hex } from "@/lib/hash";
import { SAMPLE_PASSWORD } from "@/mocks/seedUtils";
import { login, logout } from "@/services/authService";
import { appendAudit } from "@/services/auditService";
import { delay } from "@/services/delay";
import { ensureSeeded } from "@/services/seedService";
import { readJson, readMeta, resetStorage, storageKeys, writeJson } from "@/services/storage";
import { AppError } from "@/types/errors";
import type { AuditLogEntry } from "@/types/audit";
import type {
  ContestantProfile,
  Edition,
  Registration,
  VoterVerification,
  Vote,
} from "@/types/models";
import type { DemoRole } from "@/types/views";

export async function switchDemoRole(role: DemoRole): Promise<void> {
  if (role === "visitor") {
    await logout();
  } else {
    await login({
      email: role === "admin" ? "admin@example.com" : "contestant@example.com",
      password: SAMPLE_PASSWORD,
    });
  }
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.isCurrent);
  await appendAudit({
    actorId: null,
    actorRole: "demo",
    action: "demo.role_switch",
    editionId: edition?.id ?? null,
    entityType: "session",
    entityId: role,
    summary: `Switched the demo role to ${role}.`,
    metadata: { role },
  });
}

export async function addFakeVote(): Promise<{ vote: Vote; contestantName: string }> {
  await delay();
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.isCurrent);
  if (!edition) throw new AppError("NOT_FOUND", "No current edition.");
  if (
    edition.status !== "voting_open" ||
    !isWithinWindow(nowIso(), edition.votingOpensAt, edition.votingClosesAt)
  ) {
    throw new AppError("VOTING_CLOSED", "Fake votes can only be added while voting is open.");
  }
  const registrations = readJson<Registration[]>(storageKeys.registrations, []).filter(
    (item) => item.editionId === edition.id && item.status === "finalist",
  );
  if (registrations.length === 0) {
    throw new AppError("NOT_FOUND", "There are no finalists to add a vote for.");
  }
  const registration = registrations[Math.floor(Math.random() * registrations.length)]!;
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const contestantName =
    profiles.find((item) => item.id === registration.contestantId)?.displayName ?? "Contestant";
  const salt = readMeta()?.salt ?? "sample-salt-v1";
  const nonce = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const phoneHash = sha256Hex(`${salt}:demo-voter-${nonce}`);
  const now = nowIso();
  const verification: VoterVerification = {
    id: createId("ver"),
    editionId: edition.id,
    phoneHash,
    phoneLast4: "0000",
    otpRequestedAt: now,
    expiresAt: addMinutes(now, 10),
    verifiedAt: now,
    attempts: 1,
    status: "verified",
  };
  const vote: Vote = {
    id: createId("vote"),
    editionId: edition.id,
    contestantId: registration.contestantId,
    voterVerificationId: verification.id,
    voterPhoneHash: phoneHash,
    voterPhoneLast4: "0000",
    createdAt: now,
    invalidatedAt: null,
    invalidReason: null,
  };
  writeJson(storageKeys.verifications, [
    ...readJson<VoterVerification[]>(storageKeys.verifications, []),
    verification,
  ]);
  writeJson(storageKeys.votes, [...readJson<Vote[]>(storageKeys.votes, []), vote]);
  await appendAudit({
    actorId: null,
    actorRole: "demo",
    action: "demo.votes_added",
    editionId: edition.id,
    entityType: "vote",
    entityId: vote.id,
    summary: `Added a demo vote for ${contestantName}.`,
    metadata: { contestantId: vote.contestantId, demo: true },
  });
  return { vote, contestantName };
}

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
