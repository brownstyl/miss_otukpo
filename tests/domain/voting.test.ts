import { describe, expect, it } from "vitest";
import { canVote, countValidVotes, type VotingContext } from "@/domain/voting";
import type { Vote } from "@/types/models";

const base: VotingContext = {
  editionId: "edt_1",
  contestantId: "cst_1",
  editionStatus: "voting_open",
  now: "2026-12-10T12:00:00.000Z",
  votingOpensAt: "2026-12-01T00:00:00.000Z",
  votingClosesAt: "2026-12-20T00:00:00.000Z",
  contestantStatus: "finalist",
  votingMode: "per_edition",
  selfVotingMode: "block_own_entry",
  voterPhoneHash: "hash-voter",
  contestantPhoneHash: "hash-contestant",
  voterIsContestant: false,
  hasVotedInEdition: false,
  hasVotedForContestant: false,
};

function vote(overrides: Partial<Vote>): Vote {
  return {
    id: "vote_1",
    editionId: "edt_1",
    contestantId: "cst_1",
    voterVerificationId: "ver_1",
    voterPhoneHash: "hash-voter",
    voterPhoneLast4: "0001",
    createdAt: "2026-12-10T12:00:00.000Z",
    invalidatedAt: null,
    invalidReason: null,
    ...overrides,
  };
}

describe("canVote", () => {
  it("allows an eligible voter inside the window", () => {
    expect(canVote(base)).toEqual({ allowed: true });
  });

  it("blocks voting outside the window", () => {
    const result = canVote({ ...base, now: "2026-12-21T00:00:00.000Z" });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.code).toBe("VOTING_CLOSED");
  });

  it("blocks a second vote per edition", () => {
    const result = canVote({ ...base, hasVotedInEdition: true });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.code).toBe("ALREADY_VOTED");
  });

  it("allows voting for another contestant in per-contestant mode", () => {
    expect(
      canVote({ ...base, votingMode: "per_contestant", hasVotedForContestant: false }),
    ).toEqual({ allowed: true });
  });

  it("blocks the same contestant twice in per-contestant mode", () => {
    const result = canVote({ ...base, votingMode: "per_contestant", hasVotedForContestant: true });
    expect(result.allowed).toBe(false);
  });

  it("blocks a contestant voting for her own entry by default", () => {
    const result = canVote({ ...base, contestantPhoneHash: "hash-voter", voterIsContestant: true });
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.code).toBe("SELF_VOTE_BLOCKED");
  });

  it("blocks all contestant votes when self-voting is blocked entirely", () => {
    const result = canVote({ ...base, selfVotingMode: "blocked", voterIsContestant: true });
    expect(result.allowed).toBe(false);
  });
});

describe("valid vote counting", () => {
  it("excludes invalid votes", () => {
    const votes = [
      vote({ id: "vote_1" }),
      vote({ id: "vote_2", invalidatedAt: "2026-12-11T00:00:00.000Z", invalidReason: "fraud" }),
      vote({ id: "vote_3" }),
    ];
    expect(countValidVotes(votes)).toBe(2);
    expect(countValidVotes(votes, "cst_1")).toBe(2);
  });

  it("scopes counts to one edition when an edition is provided", () => {
    const votes = [
      vote({ id: "vote_1" }),
      vote({ id: "vote_2", editionId: "edt_2" }),
      vote({ id: "vote_3", editionId: "edt_2" }),
    ];
    expect(countValidVotes(votes, "cst_1", "edt_1")).toBe(1);
    expect(countValidVotes(votes, "cst_1", "edt_2")).toBe(2);
  });
});
