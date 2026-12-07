import { beforeEach, describe, expect, it } from "vitest";
import {
  getProfileForUser,
  getSessionUser,
  login,
  logout,
  saveProfile,
  setProfilePublished,
  signup,
} from "@/services/authService";
import { freshSeed } from "./helpers";

describe("auth service", () => {
  beforeEach(() => freshSeed());

  it("logs in the seeded contestant and persists the session", async () => {
    const user = await login({
      email: "contestant@example.com",
      password: "Demo1234!",
    });

    expect(user.role).toBe("contestant");
    expect((await getSessionUser())?.id).toBe(user.id);

    await logout();
    expect(await getSessionUser()).toBeNull();
  });

  it("logs in the seeded admin", async () => {
    const user = await login({ email: "admin@example.com", password: "Demo1234!" });
    expect(user.role).toBe("admin");
    expect((await getSessionUser())?.id).toBe(user.id);
  });

  it("rejects invalid credentials with a generic error", async () => {
    await expect(
      login({ email: "contestant@example.com", password: "wrong" }),
    ).rejects.toThrow(/incorrect/i);
  });

  it("signs up a contestant with an unpublished profile and can publish it", async () => {
    const user = await signup({
      name: "New Sample",
      email: "new@example.com",
      phone: "08035550002",
      password: "Demo1234!",
    });

    expect(user.role).toBe("contestant");
    expect((await getSessionUser())?.id).toBe(user.id);

    const profile = await getProfileForUser(user.id);
    expect(profile?.isPublished).toBe(false);

    await saveProfile(user.id, {
      displayName: "New Sample",
      age: 23,
      location: "Otukpo",
      bio: "A sample bio long enough for the profile.",
      aboutMe: "A longer sample about-me for the prototype profile.",
      photoPlaceholders: ["jade-gold"],
    });
    const published = await setProfilePublished(user.id, true);

    expect(published.isPublished).toBe(true);
  });

  it("rejects a duplicate email", async () => {
    await expect(
      signup({
        name: "Duplicate",
        email: "contestant@example.com",
        phone: "08035550003",
        password: "Demo1234!",
      }),
    ).rejects.toThrow(/already exists/i);
  });
});
