import { describe, expect, it } from "vitest";
import { LoginSchema, SignupSchema } from "@/features/auth/schemas";

describe("auth schemas", () => {
  it("validates login fields", () => {
    expect(LoginSchema.safeParse({ email: "a@example.com", password: "x" }).success).toBe(true);
    expect(LoginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
    expect(LoginSchema.safeParse({ email: "a@example.com", password: "" }).success).toBe(false);
  });

  it("validates a Nigerian phone and matching passwords", () => {
    const valid = {
      name: "New Sample",
      email: "new@example.com",
      phone: "08035550002",
      password: "Demo1234!",
      confirmPassword: "Demo1234!",
    };
    expect(SignupSchema.safeParse(valid).success).toBe(true);

    const mismatch = SignupSchema.safeParse({
      ...valid,
      confirmPassword: "Different123!",
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]?.path).toEqual(["confirmPassword"]);
    }

    expect(SignupSchema.safeParse({ ...valid, phone: "123" }).success).toBe(false);
  });
});
