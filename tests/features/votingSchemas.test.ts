import { describe, expect, it } from "vitest";
import { OtpSchema, PhoneSchema } from "@/features/voting/schemas";

describe("voting schemas", () => {
  it("accepts Nigerian phone formats", () => {
    expect(PhoneSchema.safeParse({ phone: "08030000001" }).success).toBe(true);
    expect(PhoneSchema.safeParse({ phone: "+2348030000001" }).success).toBe(true);
  });

  it("rejects invalid phones", () => {
    expect(PhoneSchema.safeParse({ phone: "123" }).success).toBe(false);
    expect(PhoneSchema.safeParse({ phone: "0123456789" }).success).toBe(false);
  });

  it("accepts only a six-digit OTP", () => {
    expect(OtpSchema.safeParse({ code: "123456" }).success).toBe(true);
    expect(OtpSchema.safeParse({ code: "12345" }).success).toBe(false);
    expect(OtpSchema.safeParse({ code: "abcdef" }).success).toBe(false);
  });
});
