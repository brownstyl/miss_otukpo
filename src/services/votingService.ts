import { addMinutes, isWithinWindow, nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { hashPhone, normalizePhone, phoneLast4 } from "@/lib/phone";
import { AppError } from "@/types/errors";
import type { AppErrorCode } from "@/types/errors";
import type { Edition, VoterVerification, Vote } from "@/types/models";
import type { CastVoteInput, InvalidateVoteInput, OtpRequestInput, OtpVerifyInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { evaluateVote } from "@/services/votingHelpers";
import type { VoterVoteView } from "@/services/votingHelpers";
import { readJson, readMeta, storageKeys, writeJson } from "@/services/storage";

const OTP_DEMO_CODE = "123456";
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 30_000;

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
  const phoneHash = hashPhone(phone, salt);
  const verifications = readJson<VoterVerification[]>(storageKeys.verifications, []);
  const latest = verifications
    .filter((item) => item.editionId === edition.id && item.phoneHash === phoneHash)
    .sort((a, b) => Date.parse(b.otpRequestedAt) - Date.parse(a.otpRequestedAt))[0];
  if (latest && Date.parse(now) - Date.parse(latest.otpRequestedAt) < OTP_RESEND_COOLDOWN_MS) {
    throw new AppError("AUTH_INVALID", "Please wait 30 seconds before requesting another code.");
  }
  const verification: VoterVerification = {
    id: createId("ver"),
    editionId: edition.id,
    phoneHash,
    phoneLast4: phoneLast4(phone),
    otpRequestedAt: now,
    expiresAt: addMinutes(now, 10),
    verifiedAt: null,
    attempts: 0,
    status: "pending",
  };
  writeJson(storageKeys.verifications, [...verifications, verification]);
  return { verification, demoCode: OTP_DEMO_CODE };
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
  if (verification.attempts >= OTP_MAX_ATTEMPTS) {
    verifications[index] = { ...verification, status: "expired" };
    writeJson(storageKeys.verifications, verifications);
    throw new AppError("AUTH_INVALID", "Too many attempts. Request a new code.");
  }
  if (Date.parse(nowIso()) > Date.parse(verification.expiresAt)) {
    const expired: VoterVerification = { ...verification, status: "expired" };
    verifications[index] = expired;
    writeJson(storageKeys.verifications, verifications);
    throw new AppError("AUTH_INVALID", "The code has expired. Request a new one.");
  }
  if (input.code !== OTP_DEMO_CODE) {
    const attempts = verification.attempts + 1;
    verifications[index] = {
      ...verification,
      attempts,
      status: attempts >= OTP_MAX_ATTEMPTS ? "expired" : "pending",
    };
    writeJson(storageKeys.verifications, verifications);
    throw new AppError(
      "AUTH_INVALID",
      attempts >= OTP_MAX_ATTEMPTS
        ? "Too many attempts. Request a new code."
        : "The code is incorrect.",
    );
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

export interface VoteEligibility {
  allowed: boolean;
  code: AppErrorCode | null;
  message: string | null;
  existingVotes: VoterVoteView[];
}

export async function getVoteEligibility(input: {
  editionId: string;
  contestantId: string;
  verificationId: string;
}): Promise<VoteEligibility> {
  ensureSeeded();
  await delay();
  const { decision, existingVotes } = evaluateVote(input);
  if (decision.allowed) {
    return { allowed: true, code: null, message: null, existingVotes };
  }
  return { allowed: false, code: decision.code, message: decision.message, existingVotes };
}

export async function castVote(input: CastVoteInput): Promise<Vote> {
  ensureSeeded();
  await delay();
  const { edition, verification, decision } = evaluateVote(input);
  if (!decision.allowed) throw new AppError(decision.code, decision.message);

  const votes = readJson<Vote[]>(storageKeys.votes, []);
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

