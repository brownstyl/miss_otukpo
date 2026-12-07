import { describe, expect, it } from "vitest";
import { evaluateThreshold, isValidLoweredThreshold } from "@/domain/threshold";

const candidates = [
  { contestantId: "cst_1", status: "finalist" as const, validVotes: 42 },
  { contestantId: "cst_2", status: "finalist" as const, validVotes: 20 },
  { contestantId: "cst_3", status: "finalist" as const, validVotes: 19 },
  { contestantId: "cst_4", status: "finalist" as const, validVotes: 5 },
  { contestantId: "cst_5", status: "dropped" as const, validVotes: 99 },
  { contestantId: "cst_6", status: "withdrawn" as const, validVotes: 100 },
];

describe("evaluateThreshold", () => {
  it("drops finalists below the minimum and excludes non-finalists", () => {
    const result = evaluateThreshold(candidates, 20);
    expect(result.eligible.map((item) => item.contestantId)).toEqual(["cst_1", "cst_2"]);
    expect(result.dropped.map((item) => item.contestantId)).toEqual(["cst_3", "cst_4"]);
    expect(result.noQualifier).toBe(false);
  });

  it("reports when nobody qualifies", () => {
    const result = evaluateThreshold(candidates.slice(2, 4), 20);
    expect(result.eligible).toHaveLength(0);
    expect(result.noQualifier).toBe(true);
  });

  it("validates lowered thresholds", () => {
    expect(isValidLoweredThreshold(10, 42)).toBe(true);
    expect(isValidLoweredThreshold(43, 42)).toBe(false);
    expect(isValidLoweredThreshold(-1, 42)).toBe(false);
  });
});
