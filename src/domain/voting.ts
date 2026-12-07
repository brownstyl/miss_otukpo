import type { AppErrorCode } from "@/types/errors";
import type {
  EditionId,
  EditionStatus,
  RegistrationStatus,
  SelfVotingMode,
  Vote,
  VotingMode,
} from "@/types/models";

export interface VotingContext {
  editionId: EditionId;
  contestantId: string;
  editionStatus: EditionStatus;
  now: string;
  votingOpensAt: string;
  votingClosesAt: string;
  contestantStatus: RegistrationStatus;
  votingMode: VotingMode;
  selfVotingMode: SelfVotingMode;
  voterPhoneHash: string;
  contestantPhoneHash: string | null;
  voterIsContestant: boolean;
  hasVotedInEdition: boolean;
  hasVotedForContestant: boolean;
}

export type VoteDecision =
  | { allowed: true }
  | { allowed: false; code: AppErrorCode; message: string };

export function canVote(context: VotingContext): VoteDecision {
  const { now, votingOpensAt, votingClosesAt } = context;
  if (
    context.editionStatus !== "voting_open" ||
    Date.parse(now) < Date.parse(votingOpensAt) ||
    Date.parse(now) >= Date.parse(votingClosesAt)
  ) {
    return { allowed: false, code: "VOTING_CLOSED", message: "Voting is not open right now." };
  }

  if (context.contestantStatus !== "finalist") {
    return { allowed: false, code: "NOT_FOUND", message: "This contestant is not currently eligible." };
  }

  if (context.selfVotingMode === "blocked" && context.voterIsContestant) {
    return {
      allowed: false,
      code: "SELF_VOTE_BLOCKED",
      message: "Contestants cannot vote in this edition.",
    };
  }

  if (
    context.selfVotingMode === "block_own_entry" &&
    context.contestantPhoneHash !== null &&
    context.contestantPhoneHash === context.voterPhoneHash
  ) {
    return {
      allowed: false,
      code: "SELF_VOTE_BLOCKED",
      message: "You cannot vote for your own entry.",
    };
  }

  const alreadyVoted =
    context.votingMode === "per_edition" ? context.hasVotedInEdition : context.hasVotedForContestant;
  if (alreadyVoted) {
    return { allowed: false, code: "ALREADY_VOTED", message: "This phone has already voted." };
  }

  return { allowed: true };
}

export function isValidVote(vote: Vote): boolean {
  return vote.invalidatedAt === null;
}

export function countValidVotes(
  votes: readonly Vote[],
  contestantId?: string,
  editionId?: string,
): number {
  return votes.filter(
    (vote) =>
      isValidVote(vote) &&
      (contestantId === undefined || vote.contestantId === contestantId) &&
      (editionId === undefined || vote.editionId === editionId),
  ).length;
}

export function votesByPhone(votes: readonly Vote[], phoneHash: string): Vote[] {
  return votes.filter((vote) => vote.voterPhoneHash === phoneHash);
}

export function hasVotedInEdition(votes: readonly Vote[], phoneHash: string, editionId: string): boolean {
  return votes.some((vote) => vote.voterPhoneHash === phoneHash && vote.editionId === editionId);
}

export function hasVotedForContestant(
  votes: readonly Vote[],
  phoneHash: string,
  editionId: string,
  contestantId: string,
): boolean {
  return votes.some(
    (vote) =>
      vote.voterPhoneHash === phoneHash &&
      vote.editionId === editionId &&
      vote.contestantId === contestantId,
  );
}
