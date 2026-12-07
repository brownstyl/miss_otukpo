import { beforeEach, describe, expect, it } from "vitest";
import { getLeaderboard } from "@/services/leaderboardService";
import {
  castVote,
  getVoteEligibility,
  invalidateVote,
  requestOtp,
  verifyOtp,
} from "@/services/votingService";
import type { Registration } from "@/types/models";
import { currentEdition, freshSeed, minutesFromNow, readRegistrations, setEdition } from "./helpers";

function finalists(): Registration[] {
  return readRegistrations().filter((registration) => registration.status === "finalist");
}

async function verifiedPhone(editionId: string, phone: string) {
  const { verification } = await requestOtp({ editionId, phone });
  await verifyOtp({ verificationId: verification.id, code: "123456" });
  return verification;
}

describe("voting service", () => {
  beforeEach(() => freshSeed());

  it("verifies a phone and allows exactly one vote per edition", async () => {
    const edition = currentEdition();
    const [first, second] = finalists();
    const verification = await verifiedPhone(edition.id, "+2348099990001");

    await castVote({
      editionId: edition.id,
      contestantId: first!.contestantId,
      verificationId: verification.id,
    });

    await expect(
      castVote({
        editionId: edition.id,
        contestantId: second!.contestantId,
        verificationId: verification.id,
      }),
    ).rejects.toThrow(/already voted/i);
  });

  it("reports an existing vote after OTP verification", async () => {
    const edition = currentEdition();
    const target = finalists()[0]!;
    const verification = await verifiedPhone(edition.id, "+2348099990006");

    await castVote({
      editionId: edition.id,
      contestantId: target.contestantId,
      verificationId: verification.id,
    });

    const view = await getVoteEligibility({
      editionId: edition.id,
      contestantId: target.contestantId,
      verificationId: verification.id,
    });

    expect(view.allowed).toBe(false);
    expect(view.code).toBe("ALREADY_VOTED");
    expect(view.existingVotes[0]?.displayName).toBe("Ada Sample");
  });

  it("blocks a contestant from voting for her own entry", async () => {
    const edition = currentEdition();
    const verification = await verifiedPhone(edition.id, "+2348030000001");

    await expect(
      castVote({
        editionId: edition.id,
        contestantId: "cst_001",
        verificationId: verification.id,
      }),
    ).rejects.toThrow(/own entry/i);
  });

  it("excludes an invalidated vote from the leaderboard", async () => {
    const edition = currentEdition();
    const target = finalists()[0]!;
    const before = (await getLeaderboard(edition.id)).find(
      (row) => row.contestantId === target.contestantId,
    )!.votes;

    const verification = await verifiedPhone(edition.id, "+2348099990002");
    const vote = await castVote({
      editionId: edition.id,
      contestantId: target.contestantId,
      verificationId: verification.id,
    });

    const during = (await getLeaderboard(edition.id)).find(
      (row) => row.contestantId === target.contestantId,
    )!.votes;
    expect(during).toBe(before + 1);

    await invalidateVote({ voteId: vote.id, reason: "Recorded as invalid for testing." }, "usr_000");

    const after = (await getLeaderboard(edition.id)).find(
      (row) => row.contestantId === target.contestantId,
    )!.votes;
    expect(after).toBe(before);
  });

  it("expires the verification after five failed attempts", async () => {
    const edition = currentEdition();
    const { verification } = await requestOtp({ editionId: edition.id, phone: "+2348099990003" });

    for (let attempt = 0; attempt < 4; attempt += 1) {
      await expect(
        verifyOtp({ verificationId: verification.id, code: "000000" }),
      ).rejects.toThrow(/incorrect/i);
    }
    await expect(
      verifyOtp({ verificationId: verification.id, code: "000000" }),
    ).rejects.toThrow(/too many attempts/i);
    await expect(
      verifyOtp({ verificationId: verification.id, code: "123456" }),
    ).rejects.toThrow(/no longer active/i);
  });

  it("enforces the 30-second resend cooldown", async () => {
    const edition = currentEdition();
    await requestOtp({ editionId: edition.id, phone: "+2348099990004" });

    await expect(
      requestOtp({ editionId: edition.id, phone: "+2348099990004" }),
    ).rejects.toThrow(/wait 30 seconds/i);
  });

  it("rejects OTP requests after voting closes", async () => {
    const edition = currentEdition();
    setEdition({ status: "voting_closed", votingClosesAt: minutesFromNow(-1) });

    await expect(
      requestOtp({ editionId: edition.id, phone: "+2348099990005" }),
    ).rejects.toThrow(/not open/i);
  });
});
