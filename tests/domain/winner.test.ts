import { describe, expect, it } from "vitest";
import { isEligibleForWin } from "@/domain/winner";
import type { RegistrationStatus } from "@/types/models";

const ineligible: RegistrationStatus[] = [
  "draft",
  "paid",
  "registered",
  "not_selected",
  "dropped",
  "withdrawn",
  "disqualified",
  "winner",
];

describe("winner appointment eligibility", () => {
  it("allows active finalists and selected registrations", () => {
    expect(isEligibleForWin("finalist")).toBe(true);
    expect(isEligibleForWin("selected")).toBe(true);
  });

  it.each(ineligible)("rejects %s", (status) => {
    expect(isEligibleForWin(status)).toBe(false);
  });
});
