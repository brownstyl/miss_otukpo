import { describe, expect, it } from "vitest";
import { formatDate, formatNaira, initials } from "@/lib/format";

describe("format helpers", () => {
  it("formats naira from minor units", () => {
    expect(formatNaira(200_000)).toBe("₦2,000");
    expect(formatNaira(0)).toBe("₦0");
  });

  it("derives initials", () => {
    expect(initials("Ada Sample")).toBe("AS");
    expect(initials("  chioma  placeholder ")).toBe("CP");
  });

  it("formats a date in WAT", () => {
    expect(formatDate("2027-03-12T12:00:00.000Z")).toBe("12 March 2027");
  });
});
