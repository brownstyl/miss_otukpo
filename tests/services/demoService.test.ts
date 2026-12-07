import { beforeEach, describe, expect, it } from "vitest";
import { getSessionUser, login } from "@/services/authService";
import { loadSnapshot, resetDemoData } from "@/services/demoService";
import { readJson, storageKeys } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import type { Vote } from "@/types/models";
import { currentEdition, freshSeed, readRefunds, readRegistrations } from "./helpers";

describe("demo snapshots", () => {
  beforeEach(() => freshSeed());

  it("loads a registration-open snapshot with no draw, votes or refunds", async () => {
    await loadSnapshot("registration_open");
    const edition = currentEdition();

    expect(edition.status).toBe("registration_open");
    expect(edition.drawCommitment).toBeNull();
    expect(readRegistrations().every((registration) => registration.status === "registered")).toBe(
      true,
    );
    expect(readRefunds()).toHaveLength(0);
    expect(readJson<Vote[]>(storageKeys.votes, [])).toHaveLength(0);
  });

  it("loads a registration-closed snapshot with a pending commitment", async () => {
    await loadSnapshot("registration_closed");
    const edition = currentEdition();

    expect(edition.status).toBe("registration_closed");
    expect(edition.drawCommitment?.revealedSeed).toBeNull();
    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(audit.some((entry) => entry.action === "draw.commitment")).toBe(true);
  });

  it("loads a results snapshot with dropped finalists and threshold refunds", async () => {
    await loadSnapshot("results");
    const edition = currentEdition();
    const registrations = readRegistrations();

    expect(edition.status).toBe("voting_closed");
    expect(registrations.find((item) => item.contestantId === "cst_009")?.status).toBe("dropped");
    expect(registrations.find((item) => item.contestantId === "cst_010")?.status).toBe("dropped");
    expect(readRefunds().filter((refund) => refund.reason === "threshold_dropped")).toHaveLength(2);
    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(audit.some((entry) => entry.action === "threshold.confirmed")).toBe(true);
  });

  it("preserves a seeded login across a phase jump", async () => {
    await login({ email: "contestant@example.com", password: "Demo1234!" });
    await loadSnapshot("registration_open");

    expect((await getSessionUser())?.email).toBe("contestant@example.com");
  });

  it("resets to the default voting snapshot and signs out", async () => {
    await login({ email: "contestant@example.com", password: "Demo1234!" });
    await resetDemoData();

    expect(currentEdition().status).toBe("voting_open");
    expect(await getSessionUser()).toBeNull();
    expect(readRegistrations().filter((item) => item.status === "finalist")).toHaveLength(10);
  });
});
