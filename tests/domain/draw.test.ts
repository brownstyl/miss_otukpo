import { describe, expect, it } from "vitest";
import {
  commitSeed,
  selectFinalistsBySeed,
  verifySeedCommitment,
} from "@/domain/draw";

const candidates = Array.from({ length: 14 }, (_, index) => `reg_${String(index + 1).padStart(3, "0")}`);

describe("selectFinalistsBySeed", () => {
  it("selects exactly N deterministically with a seed", () => {
    const first = selectFinalistsBySeed({ candidateIds: candidates, finalistTarget: 10, seed: 20270320 });
    const second = selectFinalistsBySeed({ candidateIds: candidates, finalistTarget: 10, seed: 20270320 });

    expect(first.selectedIds).toHaveLength(10);
    expect(first.notSelectedIds).toHaveLength(4);
    expect(first.selectedIds).toEqual(second.selectedIds);
    expect(first.notSelectedIds).toEqual(second.notSelectedIds);
  });

  it("never selects the same candidate twice and partitions the list", () => {
    const result = selectFinalistsBySeed({ candidateIds: candidates, finalistTarget: 10, seed: 7 });
    const combined = [...result.selectedIds, ...result.notSelectedIds];
    expect(new Set(combined).size).toBe(candidates.length);
  });

  it("selects everyone when registrations do not exceed the target", () => {
    const result = selectFinalistsBySeed({
      candidateIds: candidates.slice(0, 5),
      finalistTarget: 10,
      seed: null,
    });
    expect(result.drawNeeded).toBe(false);
    expect(result.selectedIds).toHaveLength(5);
    expect(result.notSelectedIds).toHaveLength(0);
  });

  it("requires a seed when a real draw is needed", () => {
    expect(() =>
      selectFinalistsBySeed({ candidateIds: candidates, finalistTarget: 5, seed: null }),
    ).toThrow(/seed/i);
  });
});

describe("seed commitment", () => {
  it("verifies the committed hash and rejects a different seed", () => {
    const hash = commitSeed(20270320);
    expect(verifySeedCommitment(20270320, hash)).toBe(true);
    expect(verifySeedCommitment(20270321, hash)).toBe(false);
  });
});
