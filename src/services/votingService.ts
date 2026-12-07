import { addMinutes, isWithinWindow, nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { hashPhone, normalizePhone, phoneLast4 } from "@/lib/phone";
import { canVote, hasVotedForContestant, hasVotedInEdition } from "@/domain/voting";
import { AppError } from "@/types/errors";
import type {
  ContestantProfile,
  Edition,
  Registration,
  User,
  VoterVerification,
  Vote,
} from "@/types/models";
import type { CastVoteInput, InvalidateVoteInput, OtpRequestInput, OtpVerifyInput } from "@/types/inputs";
import { ensureSeeded } from "@/mocks/seed";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { readJson, readMeta, storageKeys, writeJson } from "@/services/storage";

function requireEdition(id: string): Edition {
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.id === id);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");
  return edition;
}

export async function requestOtp(input: OtpRequestInput): Promise<{ verification: VoterVerification; demoCode: string }> {
  ensureSeeded();
  await delay();
  const edition = requireEdition(input.editionId);
  if (!isWithinWindow(nowIso(), edition.votingOpensAt, edition.votingClosesAt)) {
    throw new AppError("VOTING_CLOSED", "Voting is not open right now.");
  }
  if (edition.status !== "voting_open") {
    throw new AppError("VOTING_CLOSED", "Voting is not open right now.");
  }
  const phone = normalizePhone(input.phone);
  if (!phone) throw new AppError("AUTH_INVALID", "Enter a valid Nigerian phone number.");
  const salt = readMeta()?.salt ?? "sample-salt-v1";
  const now = nowIso();
  const verification: VoterVerification = {
    id: createId("ver"),
    editionId: edition.id,
    phoneHash: hashPhone(phone, salt),
    phoneLast4: phoneLast4(phone),
    otpRequestedAt: now,
    expiresAt: addMinutes(now, 10),
    verifiedAt: null,
    attempts: 0,
    status: "pending",
  };
  writeJson(storageKeys.verifications, [
    ...readJson<VoterVerification[]>(storageKeys.verifications, []),
    verification,
  ]);
  return { verification, demoCode: "123456" };
}

export async function verifyOtp(input: OtpVerifyInput): Promise<VoterVerification> {
  ensureSeeded();
  await delay();
  const verifications = readJson<VoterVerification[]>(storageKeys.verifications, []);
  const index = verifications.findIndex((item) => item.id === input.verificationId);
  if (index < 0) throw new AppError("NOT_FOUND", "Verification not found.");
  const verification = verifications[index]!;
  if (verification.status !== "pending") {
    throw new AppError("AUTH_INVALID", "This verification is no longer active.");
  }
  if (Date.parse(nowIso()) > Date.parse(verification.expiresAt)) {
    const expired: VoterVerification = { ...verification, status: "expired" };
    verifications[index] = expired;
    writeJson(storageKeys.verifications, verifications);
    throw new AppError("AUTH_INVALID", "The code has expired. Request a new one.");
  }
  if (input.code !== "123456") {
    const attempts = verification.attempts + 1;
    verifications[index] = { ...verification, attempts };
    writeJson(storageKeys.verifications, verifications);
    throw new AppError("AUTH_INVALID", "The code is incorrect.");
  }
  const verified: VoterVerification = {
    ...verification,
    status: "verified",
    verifiedAt: nowIso(),
    attempts: verification.attempts + 1,
  };
  verifications[index] = verified;
  writeJson(storageKeys.verifications, verifications);
  await appendAudit({
    actorId: null,
    actorRole: "system",
    action: "voter.verified",
    editionId: verification.editionId,
    entityType: "voterVerification",
    entityId: verified.id,
    summary: "A voter verified a phone number.",
  });
  return verified;
}

export async function castVote(input: CastVoteInput): Promise<Vote> {
  ensureSeeded();
  await delay();
  const edition = requireEdition(input.editionId);
  const verifications = readJson<VoterVerification[]>(storageKeys.verifications, []);
  const verification = verifications.find((item) => item.id === input.verificationId);
  if (!verification || verification.status !== "verified" || verification.editionId !== edition.id) {
    throw new AppError("AUTH_INVALID", "Verify the phone before voting.");
  }

  const registrations = readJson<Registration[]>(storageKeys.registrations, []);
  const registration = registrations.find(
    (item) => item.editionId === edition.id && item.contestantId === input.contestantId,
  );
  if (!registration) throw new AppError("NOT_FOUND", "Contestant registration not found.");

  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const users = readJson<User[]>(storageKeys.users, []);
  const profile = profiles.find((item) => item.id === input.contestantId);
  const contestantUser = profile ? users.find((user) => user.id === profile.userId) : undefined;
  const votes = readJson<Vote[]>(storageKeys.votes, []);

  const decision = canVote({
    editionId: edition.id,
    contestantId: input.contestantId,
    editionStatus: edition.status,
    now: nowIso(),
    votingOpensAt: edition.votingOpensAt,
    votingClosesAt: edition.votingClosesAt,
    contestantStatus: registration.status,
    votingMode: edition.votingMode,
    selfVotingMode: edition.selfVotingMode,
    voterPhoneHash: verification.phoneHash,
    contestantPhoneHash: contestantUser?.phoneHash ?? null,
    voterIsContestant: users.some(
      (user) => user.role === "contestant" && user.phoneHash === verification.phoneHash,
    ),
    hasVotedInEdition: hasVotedInEdition(votes, verification.phoneHash, edition.id),
    hasVotedForContestant: hasVotedForContestant(
      votes,
      verification.phoneHash,
      edition.id,
      input.contestantId,
    ),
  });
  if (!decision.allowed) throw new AppError(decision.code, decision.message);

  const vote: Vote = {
    id: createId("vote"),
    editionId: edition.id,
    contestantId: input.contestantId,
    voterVerificationId: verification.id,
    voterPhoneHash: verification.phoneHash,
    voterPhoneLast4: verification.phoneLast4,
    createdAt: nowIso(),
    invalidatedAt: null,
    invalidReason: null,
  };
  writeJson(storageKeys.votes, [...votes, vote]);
  await appendAudit({
    actorId: null,
    actorRole: "system",
    action: "vote.cast",
    editionId: edition.id,
    entityType: "vote",
    entityId: vote.id,
    summary: "A vote was cast.",
    metadata: { contestantId: vote.contestantId },
  });
  return vote;
}

export async function invalidateVote(input: InvalidateVoteInput, actorId: string): Promise<Vote> {
  ensureSeeded();
  await delay();
  if (input.reason.trim().length < 10) {
    throw new AppError("INVALID_REASON_REQUIRED", "Provide a reason of at least 10 characters.");
  }
  const votes = readJson<Vote[]>(storageKeys.votes, []);
  const index = votes.findIndex((vote) => vote.id === input.voteId);
  if (index < 0) throw new AppError("NOT_FOUND", "Vote not found.");
  const updated: Vote = {
    ...votes[index]!,
    invalidatedAt: nowIso(),
    invalidReason: input.reason.trim(),
  };
  votes[index] = updated;
  writeJson(storageKeys.votes, votes);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "vote.invalidated",
    editionId: updated.editionId,
    entityType: "vote",
    entityId: updated.id,
    summary: "A vote was marked invalid.",
    metadata: { reason: input.reason.trim(), contestantId: updated.contestantId },
  });
  return updated;
}

