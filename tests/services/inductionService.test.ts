import { beforeEach, describe, expect, it } from "vitest";
import { listHallOfFame } from "@/services/hallOfFameService";
import { inductWinner } from "@/services/inductionService";
import { readJson, storageKeys } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import type { Edition, Registration } from "@/types/models";
import { freshSeed, readRegistrations } from "./helpers";

describe("one-tap Hall of Fame induction", () => {
  beforeEach(() => freshSeed());

  it("moves a finalist into the Hall of Fame and completes the edition", async () => {
    const editionId = "edt_2027";
    const winner = await inductWinner(editionId, "cst_002", "usr_000");

    expect(winner.contestantId).toBe("cst_002");
    expect(winner.method).toBe("physical_pageant");
    expect(winner.editionId).toBe(editionId);

    const registrations = readRegistrations();
    expect(
      registrations.find((r) => r.editionId === editionId && r.contestantId === "cst_002")?.status,
    ).toBe("winner");

    const stored = readJson<Edition[]>(storageKeys.editions, []).find((e) => e.id === editionId);
    expect(stored?.status).toBe("completed");

    const hall = await listHallOfFame();
    expect(hall[0]?.contestant?.displayName).toBe("Blessing Demo");
    expect(hall[0]?.winner.method).toBe("physical_pageant");

    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(audit.some((entry) => entry.action === "winner.inducted")).toBe(true);
  });

  it("rejects a second winner for the same edition", async () => {
    await inductWinner("edt_2027", "cst_002", "usr_000");
    await expect(inductWinner("edt_2027", "cst_003", "usr_000")).rejects.toThrow(/already has a winner/i);
  });

  it("rejects a contestant who is not an active finalist", async () => {
    const registrations = readRegistrations();
    const dropped: Registration | undefined = registrations.find(
      (r) => r.editionId === "edt_2027" && r.status === "not_selected",
    );
    const target = dropped?.contestantId ?? "cst_099";
    await expect(inductWinner("edt_2027", target, "usr_000")).rejects.toThrow(/active finalist/i);
  });
});
