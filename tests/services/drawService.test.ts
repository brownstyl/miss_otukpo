import { beforeEach, describe, expect, it } from "vitest";
import { commitSeed } from "@/domain/draw";
import { countOverrides, listAudit } from "@/services/auditService";
import { runDraw } from "@/services/drawService";
import { readJson, storageKeys, writeJson } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import type { Edition } from "@/types/models";
import { SAMPLE_SEED } from "@/mocks/seedUtils";
import {
  daysFromNow,
  freshSeed,
  readRefunds,
  readRegistrations,
  setEdition,
  writeRegistrations,
} from "./helpers";

function preparePreDraw(): Edition {
  const edition = setEdition({
    status: "registration_closed",
    registrationOpensAt: daysFromNow(-49),
    registrationClosesAt: daysFromNow(-7),
    votingOpensAt: daysFromNow(1),
    votingClosesAt: daysFromNow(22),
    drawCommitment: {
      seedHash: commitSeed(SAMPLE_SEED),
      committedAt: daysFromNow(-8),
      revealedSeed: null,
      revealedAt: null,
      auditEntryId: "aud_seed_commitment",
    },
  });

  writeRegistrations(
    readRegistrations().map((registration) => ({
      ...registration,
      status: "registered" as const,
      refundId: null,
      selectedAt: null,
      droppedAt: null,
      carriedOverToEditionId: null,
      isCarriedOver: false,
      drawBatchId: null,
    })),
  );
  writeJson(storageKeys.refunds, []);
  writeJson(storageKeys.drawSeeds, { [edition.id]: SAMPLE_SEED });

  const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []).filter(
    (entry) => entry.action !== "draw.run" && entry.action !== "draw.override",
  );
  writeJson(storageKeys.audit, audit);

  return edition;
}

describe("draw service", () => {
  beforeEach(() => freshSeed());

  it("runs the committed draw once, refunds the rest, and caps overrides", async () => {
    const edition = preparePreDraw();
    const outcome = await runDraw(edition.id, "usr_000");

    expect(outcome.result.drawNeeded).toBe(true);
    expect(outcome.result.selectedIds).toHaveLength(10);
    expect(outcome.result.notSelectedIds).toHaveLength(4);
    expect(outcome.refundsCreated).toBe(4);
    expect(readRefunds()).toHaveLength(4);
    expect(readRegistrations().filter((item) => item.status === "finalist")).toHaveLength(10);
    expect(readRegistrations().filter((item) => item.status === "not_selected")).toHaveLength(4);

    const stored = readJson<Edition[]>(storageKeys.editions, []).find(
      (item) => item.id === edition.id,
    );
    expect(stored?.drawCommitment?.revealedSeed).toBe(String(SAMPLE_SEED));

    const drawEntry = (await listAudit()).find((entry) => entry.action === "draw.run");
    expect(drawEntry?.metadata.seed).toBe(SAMPLE_SEED);
    expect(drawEntry?.metadata.commitmentVerified).toBe(true);
    expect(drawEntry?.metadata.candidateIds).toHaveLength(14);
    expect(drawEntry?.metadata.selectedIds).toHaveLength(10);
    expect(drawEntry?.metadata.notSelectedIds).toHaveLength(4);

    await expect(runDraw(edition.id, "usr_000")).rejects.toThrow(/override needs a reason/i);

    const override = await runDraw(
      edition.id,
      "usr_000",
      "Re-run after a recorded review of the candidates.",
    );
    expect(override.result.selectedIds).toHaveLength(10);
    expect(await countOverrides(edition.id)).toBe(1);

    await expect(
      runDraw(edition.id, "usr_000", "A second override attempt must not be allowed."),
    ).rejects.toThrow(/single draw override/i);
  });

  it("keeps the seeded draw reproducible from the published seed", async () => {
    const edition = preparePreDraw();
    const first = await runDraw(edition.id, "usr_000");
    const second = await runDraw(
      edition.id,
      "usr_000",
      "Reproduce the same committed result with the same seed.",
    );

    expect(second.result.selectedIds).toEqual(first.result.selectedIds);
    expect(second.result.notSelectedIds).toEqual(first.result.notSelectedIds);
  });

  it("blocks the draw while registration is still open", async () => {
    const edition = setEdition({ status: "registration_open", registrationClosesAt: daysFromNow(3) });

    await expect(runDraw(edition.id, "usr_000")).rejects.toThrow(/after registration closes/i);
  });
});
