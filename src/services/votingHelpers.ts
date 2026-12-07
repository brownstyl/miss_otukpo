import { canVote, hasVotedForContestant, hasVotedInEdition } from "@/domain/voting";
import type { VoteDecision } from "@/domain/voting";
import { nowIso } from "@/lib/dates";
import { AppError } from "@/types/errors";
import type {
  ContestantProfile,
  Edition,
  Registration,
  User,
  VoterVerification,
  Vote,
} from "@/types/models";
import { readJson, storageKeys } from "@/services/storage";

export interface VoterVoteView {
  contestantId: string;
  displayName: string;
  createdAt: string;
  invalidatedAt: string | null;
}

export interface VoteEvaluation {
  edition: Edition;
  verification: VoterVerification;
  decision: VoteDecision;
  existingVotes: VoterVoteView[];
}

export function evaluateVote(input: {
  editionId: string;
  contestantId: string;
  verificationId: string;
}): VoteEvaluation {
  const edition = readJson<Edition[]>(storageKeys.editions, []).find(
    (item) => item.id === input.editionId,
  );
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");

  const verification = readJson<VoterVerification[]>(storageKeys.verifications, []).find(
    (item) => item.id === input.verificationId,
  );
  if (
    !verification ||
    verification.status !== "verified" ||
    verification.editionId !== edition.id
  ) {
    throw new AppError("AUTH_INVALID", "Verify the phone before voting.");
  }

  const registration = readJson<Registration[]>(storageKeys.registrations, []).find(
    (item) => item.editionId === edition.id && item.contestantId === input.contestantId,
  );
  if (!registration) throw new AppError("NOT_FOUND", "Contestant registration not found.");

  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const users = readJson<User[]>(storageKeys.users, []);
  const votes = readJson<Vote[]>(storageKeys.votes, []);
  const profile = profiles.find((item) => item.id === input.contestantId);
  const contestantUser = profile ? users.find((user) => user.id === profile.userId) : undefined;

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

  const existingVotes = votes
    .filter(
      (vote) =>
        vote.editionId === edition.id && vote.voterPhoneHash === verification.phoneHash,
    )
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map((vote) => ({
      contestantId: vote.contestantId,
      displayName:
        profiles.find((item) => item.id === vote.contestantId)?.displayName ?? "Contestant",
      createdAt: vote.createdAt,
      invalidatedAt: vote.invalidatedAt,
    }));

  return { edition, verification, decision, existingVotes };
}
