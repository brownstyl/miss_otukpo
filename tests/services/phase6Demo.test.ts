import { beforeEach, describe, expect, it } from "vitest";
import { getSessionUser } from "@/services/authService";
import {
  addFakeVote,
  loadSnapshot,
  switchDemoRole,
} from "@/services/demoService";
import {
  FIXED_DEMO_SEED,
  getDemoSettings,
  nextDrawSeed,
  saveDemoSettings,
} from "@/services/demoSettings";
import { armMockFailure, consumeMockFailure } from "@/services/mockFailure";
import { readJson, storageKeys } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import type { Vote } from "@/types/models";
import { freshSeed, readRegistrations } from "./helpers";

describe("phase 6 demo controls", () => {
  beforeEach(() => freshSeed());

  it("switches the demo role and logs the action", async () => {
    await switchDemoRole("admin");
    expect((await getSessionUser())?.role).toBe("admin");

    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(audit.some((entry) => entry.action === "demo.role_switch")).toBe(true);

    await switchDemoRole("visitor");
    expect(await getSessionUser()).toBeNull();
  });

  it("adds one fake valid vote to a finalist", async () => {
    const before = readJson<Vote[]>(storageKeys.votes, []).length;
    const result = await addFakeVote();

    expect(readJson<Vote[]>(storageKeys.votes, []).length).toBe(before + 1);
    expect(result.vote.invalidatedAt).toBeNull();
    expect(
      readRegistrations().some(
        (registration) =>
          registration.contestantId === result.vote.contestantId &&
          registration.status === "finalist",
      ),
    ).toBe(true);

    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(audit.some((entry) => entry.action === "demo.votes_added")).toBe(true);
  });

  it("does not add a fake vote when voting is closed", async () => {
    await loadSnapshot("results");
    await expect(addFakeVote()).rejects.toThrow(/voting is open/i);
  });

  it("stores the fixed draw seed setting", () => {
    expect(getDemoSettings().fixedSeed).toBe(true);
    expect(nextDrawSeed()).toBe(FIXED_DEMO_SEED);

    saveDemoSettings({ fixedSeed: false });
    expect(getDemoSettings().fixedSeed).toBe(false);
    expect(typeof nextDrawSeed()).toBe("number");
  });

  it("arms a one-shot mock failure", () => {
    armMockFailure();
    expect(consumeMockFailure()).toBe(true);
    expect(consumeMockFailure()).toBe(false);
  });
});
