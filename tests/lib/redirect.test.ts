import { describe, expect, it } from "vitest";
import { safeNext } from "@/features/auth/redirect";

describe("safeNext", () => {
  it("accepts internal paths", () => {
    expect(safeNext("/me/profile", "/me")).toBe("/me/profile");
  });

  it("rejects external, protocol-relative and auth paths", () => {
    expect(safeNext("https://evil.example", "/me")).toBe("/me");
    expect(safeNext("//evil.example", "/me")).toBe("/me");
    expect(safeNext("/auth/login", "/me")).toBe("/me");
    expect(safeNext(null, "/me")).toBe("/me");
  });
});
