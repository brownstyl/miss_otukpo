import { describe, expect, it } from "vitest";
import { calculateWinner } from "@/domain/winner";

const base = [
  { contestantId: "cst_1", status: "finalist" as const, validVotes: 40 },
  { contestantId: "cst_2", status: "finalist" as const, validVotes: 25 },
  { contestantId: "cst_3", status: "dropped" as const, validVotes: 30 },
  { contestantId: "cst_4", status: "withdrawn" as const, validVotes: 90 },
  { contestantId: "cst_5", status: "disqualified" as const, validVotes: 80 },
  { contestantId: "cst_6", status: "not_selected" as const, validVotes: 70 },
];

describe("calculateWinner", () => {
  it("returns the highest valid finalist and excludes ineligible statuses", () => {
    const result = calculateWinner(base);
    expect(result.winnerId).toBe("cst_1");
    expect(result.maxVotes).toBe(40);
    expect(result.requiresTieBreak).toBe(false);
  });

  it("returns a tie for the admin to decide", () => {
    const result = calculateWinner([
      { contestantId: "cst_1", status: "finalist" as const, validVotes: 40 },
      { contestantId: "cst_2", status: "finalist" as const, validVotes: 40 },
    ]);
    expect(result.winnerId).toBeNull();
    expect(result.tiedIds).toEqual(["cst_1", "cst_2"]);
    expect(result.requiresTieBreak).toBe(true);
  });

  it("returns no winner when no finalist is eligible", () => {
    const result = calculateWinner([
      { contestantId: "cst_1", status: "dropped" as const, validVotes: 50 },
    ]);
    expect(result.winnerId).toBeNull();
  });
});
