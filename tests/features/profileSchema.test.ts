import { describe, expect, it } from "vitest";
import { ProfileSchema } from "@/features/contestants/profileSchema";

const valid = {
  displayName: "Ada Sample",
  age: 24,
  location: "Otukpo",
  bio: "A short sample bio for the prototype.",
  aboutMe: "A longer sample about-me that meets the minimum length.",
  instagram: "https://instagram.com/sample",
  x: "",
  facebook: "",
  photoPlaceholders: ["jade-gold"],
};

describe("profile schema", () => {
  it("accepts a complete profile", () => {
    expect(ProfileSchema.safeParse(valid).success).toBe(true);
  });

  it("enforces the 18+ age rule", () => {
    expect(ProfileSchema.safeParse({ ...valid, age: 17 }).success).toBe(false);
  });

  it("rejects short bios and non-http social links", () => {
    expect(ProfileSchema.safeParse({ ...valid, bio: "short" }).success).toBe(false);
    expect(
      ProfileSchema.safeParse({ ...valid, instagram: "ftp://example.com/photo" }).success,
    ).toBe(false);
  });
});
