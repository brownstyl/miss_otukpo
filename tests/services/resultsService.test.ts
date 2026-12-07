import { beforeEach, describe, expect, it } from "vitest";
import { listHallOfFame } from "@/services/hallOfFameService";
import { confirmThreshold, previewThreshold, resolveNoQualifier } from "@/services/resultsService";
import { announceWinner, previewWinner } from "@/services/winnerService";
import { readJson, storageKeys } from "@/services/storage";
import type { Edition } from "@/types/models";
import {
  currentEdition,
  daysFromNow,
  freshSeed,
  minutesFromNow,
  readRefunds,
  readRegistrations,
  setEdition,
} from "./helpers";

function closeVoting() {
  return setEdition({
    status: "voting_closed",
    votingClosesAt: minutesFromNow(-1),
    minimumVotes: 20,
  });
}

describe("threshold and winner services", () => {
  beforeEach(() => freshSeed());

  it("previews and confirms threshold drops with carried-over refunds", async () => {
    const edition = closeVoting();
    const preview = await previewThreshold(edition.id);

    expect(preview.eligible).toHaveLength(8);
    expect(preview.dropped.map((candidate) => candidate.contestantId).sort()).toEqual([
      "cst_009",
      "cst_010",
    ]);
    expect(preview.noQualifier).toBe(false);

    const result = await confirmThreshold(edition.id, "usr_000");
    expect(result.applied).toBe(true);

    const registrations = readRegistrations();
    for (const contestantId of ["cst_009", "cst_010"]) {
      const registration = registrations.find((item) => item.contestantId === contestantId);
      expect(registration?.status).toBe("dropped");
      expect(registration?.isCarriedOver).toBe(true);
    }
    expect(readRefunds().filter((refund) => refund.reason === "threshold_dropped")).toHaveLength(2);
  });

  it("announces the highest valid-vote finalist and updates the Hall of Fame", async () => {
    const edition = closeVoting();
    await confirmThreshold(edition.id, "usr_000");

    const preview = await previewWinner(edition.id);
    expect(preview.winnerId).toBe("cst_001");
    expect(preview.requiresTieBreak).toBe(false);

    const winner = await announceWinner(edition.id, "usr_000");
    expect(winner.contestantId).toBe("cst_001");
    expect(winner.voteCount).toBe(142);
    expect(winner.method).toBe("votes");

    const stored = readJson<Edition[]>(storageKeys.editions, []).find(
      (item) => item.id === edition.id,
    );
    expect(stored?.status).toBe("completed");

    const hall = await listHallOfFame();
    expect(hall[0]?.contestant?.displayName).toBe("Ada Sample");
    expect(hall.map((entry) => entry.contestant?.displayName)).toContain("Ngozi Sample");
  });

  it("requires voting to be closed before threshold evaluation", async () => {
    const edition = setEdition({ status: "voting_closed", votingClosesAt: daysFromNow(1) });

    await expect(previewThreshold(edition.id)).rejects.toThrow(/voting must close/i);
  });

  it("resolves a genuine no-qualifier state and rejects a false one", async () => {
    const noQualifier = setEdition({
      status: "voting_closed",
      votingClosesAt: minutesFromNow(-1),
      minimumVotes: 1000,
    });
    const preview = await previewThreshold(noQualifier.id);
    expect(preview.noQualifier).toBe(true);

    const extended = await resolveNoQualifier(
      noQualifier.id,
      {
        resolution: "extend_voting",
        reason: "Turnout is too low to certify a winner.",
        newVotingClosesAt: daysFromNow(7),
      },
      "usr_000",
    );
    expect(extended.status).toBe("voting_open");

    const qualifies = closeVoting();
    await expect(
      resolveNoQualifier(
        qualifies.id,
        {
          resolution: "void_edition",
          reason: "This must be rejected because finalists meet the threshold.",
        },
        "usr_000",
      ),
    ).rejects.toThrow(/at least one finalist meets/i);
  });

  it("seeds archived winners as their own profiles", async () => {
    const hall = await listHallOfFame();
    const names = hall.map((entry) => entry.contestant?.displayName);

    expect(names).toContain("Ngozi Sample");
    expect(names).toContain("Amara Example");
    expect(names).not.toContain("Ada Sample");
    expect(currentEdition().year).toBe(2027);
  });
});
