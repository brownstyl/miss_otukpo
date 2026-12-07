import { describe, expect, it } from "vitest";
import { countdownParts } from "@/lib/dates";

describe("countdownParts", () => {
  it("splits the remaining time into days, hours, minutes and seconds", () => {
    const parts = countdownParts(
      "2026-12-10T12:00:00.000Z",
      new Date("2026-12-09T10:30:15.000Z"),
    );

    expect(parts).toEqual({
      days: 1,
      hours: 1,
      minutes: 29,
      seconds: 45,
      isPast: false,
    });
  });

  it("clamps a past target to zero", () => {
    const parts = countdownParts(
      "2026-12-09T10:30:15.000Z",
      new Date("2026-12-10T10:30:15.000Z"),
    );

    expect(parts.isPast).toBe(true);
    expect(parts.days).toBe(0);
  });
});
