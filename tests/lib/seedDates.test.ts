import { describe, expect, it } from "vitest";
import { at, reanchorSeedBase } from "@/mocks/seedUtils";

describe("seed date re-anchoring", () => {
  it("moves relative seed dates to the new anchor", () => {
    reanchorSeedBase(Date.parse("2027-01-01T00:00:00.000Z"));
    expect(at(0)).toBe("2027-01-01T00:00:00.000Z");
    expect(at(6)).toBe("2027-01-07T00:00:00.000Z");

    // Re-anchoring on reset/jump means "today" — the snapshot never goes stale.
    reanchorSeedBase();
    const driftDays = Math.abs(Date.parse(at(0)) - Date.now()) / 86_400_000;
    expect(driftDays).toBeLessThan(0.001);
  });
});
