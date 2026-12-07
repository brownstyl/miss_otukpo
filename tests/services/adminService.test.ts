import { beforeEach, describe, expect, it } from "vitest";
import { getEditionStats, listAdminRegistrations, listAdminVotes } from "@/services/adminService";
import { exitRegistration } from "@/services/registrationService";
import { readJson, storageKeys } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import { currentEdition, freshSeed, readRegistrations } from "./helpers";

describe("admin service", () => {
  beforeEach(() => freshSeed());

  it("computes dashboard stats for the default snapshot", async () => {
    const stats = await getEditionStats(currentEdition().id);

    expect(stats.paidRegistrations).toBe(14);
    expect(stats.finalists).toBe(10);
    expect(stats.votesCast).toBe(676);
    expect(stats.uniqueVoters).toBe(676);
    expect(stats.invalidVotes).toBe(0);
    expect(stats.mockRevenueMinor).toBe(2_800_000);
    expect(stats.mockRefundedMinor).toBe(800_000);
  });

  it("joins profiles, users, payments and refunds for the registrations table", async () => {
    const rows = await listAdminRegistrations(currentEdition().id);

    expect(rows).toHaveLength(14);
    expect(rows.every((row) => row.profile && row.user && row.payment)).toBe(true);
    expect(rows.some((row) => row.refund?.reason === "not_selected")).toBe(true);
  });

  it("lists vote records for admin review", async () => {
    const rows = await listAdminVotes(currentEdition().id);

    expect(rows).toHaveLength(676);
    expect(rows[0]?.contestantName.length).toBeGreaterThan(0);
  });

  it("disqualifies a registration with a reason and writes an audit entry", async () => {
    const registration = readRegistrations().find((item) => item.status === "finalist");
    expect(registration).toBeDefined();

    const updated = await exitRegistration(
      {
        registrationId: registration!.id,
        status: "disqualified",
        reason: "Sample disqualification reason.",
      },
      "usr_000",
    );

    expect(updated.status).toBe("disqualified");
    expect(updated.statusReason).toBe("Sample disqualification reason.");
    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(
      audit.some(
        (entry) =>
          entry.action === "registration.disqualified" && entry.entityId === registration!.id,
      ),
    ).toBe(true);
  });
});
