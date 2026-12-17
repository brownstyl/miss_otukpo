import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createEdition,
  getCurrentEdition,
  publishDrawCommitment,
  updateEdition,
} from "@/services/editionService";
import {
  getAvailableEditionTransitions,
  transitionEdition,
} from "@/services/editionPhaseService";
import { runDraw } from "@/services/drawService";
import { loadSnapshot } from "@/services/demoService";
import { readJson, storageKeys } from "@/services/storage";
import type { AuditLogEntry } from "@/types/audit";
import type { EditionInput } from "@/types/inputs";
import { currentEdition, freshSeed, readRefunds, readRegistrations } from "./helpers";

const DAY = 86_400_000;

function editionInput(overrides: Partial<EditionInput> = {}): EditionInput {
  const now = Date.now();
  return {
    name: "Test Edition",
    year: new Date().getFullYear(),
    slug: "test-edition",
    currency: "NGN",
    registrationFeeMinor: 200_000,
    registrationOpensAt: new Date(now + DAY).toISOString(),
    registrationClosesAt: new Date(now + 7 * DAY).toISOString(),
    finalistTarget: 10,
    votingOpensAt: new Date(now + 8 * DAY).toISOString(),
    votingClosesAt: new Date(now + 14 * DAY).toISOString(),
    minimumVotes: 20,
    contestDate: new Date(now + 21 * DAY).toISOString(),
    status: "draft",
    votingMode: "per_edition",
    selfVotingMode: "block_own_entry",
    drawTransparencyMode: "committed_hash",
    noQualifierResolution: "extend_voting",
    carryOverFeeRule: "pay_again",
    thresholdDropRefundPolicy: "full_refund",
    isCurrent: false,
    ...overrides,
  };
}

describe("admin edition and draw flow", () => {
  beforeEach(() => freshSeed());

  it("rejects invalid edition settings", async () => {
    const edition = currentEdition();

    await expect(
      updateEdition(edition.id, { registrationFeeMinor: -1 }, "usr_000"),
    ).rejects.toThrow(/fee/i);

    await expect(
      updateEdition(
        edition.id,
        { registrationClosesAt: edition.registrationOpensAt },
        "usr_000",
      ),
    ).rejects.toThrow(/close after/i);
  });

  it("rejects creating an edition in a past year", async () => {
    await expect(
      createEdition(
        editionInput({ year: new Date().getFullYear() - 1 }),
        "usr_000",
      ),
    ).rejects.toThrow(/year cannot be in the past/i);
  });

  it("rejects creating a new edition with dates in the past", async () => {
    await expect(
      createEdition(
        editionInput({ registrationOpensAt: new Date(Date.now() - DAY).toISOString() }),
        "usr_000",
      ),
    ).rejects.toThrow(/past/i);
  });

  it("allows editing a live edition without moving its past dates", async () => {
    const edition = currentEdition();
    const updated = await updateEdition(
      edition.id,
      { registrationFeeMinor: 250_000 },
      "usr_000",
    );

    expect(updated.registrationFeeMinor).toBe(250_000);
  });

  it("rejects moving a future date into the past", async () => {
    const edition = currentEdition();

    await expect(
      updateEdition(
        edition.id,
        { votingClosesAt: new Date(Date.now() - DAY).toISOString() },
        "usr_000",
      ),
    ).rejects.toThrow(/voting close date cannot be moved into the past/i);
  });

  it("requires phase changes to use the audited transition service", async () => {
    const edition = currentEdition();

    await expect(
      updateEdition(edition.id, { status: "draft" }, "usr_000"),
    ).rejects.toThrow(/phase transition control/i);
  });

  it("allows only date-ready phase changes and logs them", async () => {
    vi.useFakeTimers();
    const now = Date.now();
    vi.setSystemTime(now);
    const created = await createEdition(
      editionInput({
        name: "Transition Test",
        slug: "transition-test",
        registrationOpensAt: new Date(now + DAY).toISOString(),
        registrationClosesAt: new Date(now + 4 * DAY).toISOString(),
        votingOpensAt: new Date(now + 5 * DAY).toISOString(),
        votingClosesAt: new Date(now + 8 * DAY).toISOString(),
        contestDate: new Date(now + 9 * DAY).toISOString(),
      }),
      "usr_000",
    );

    vi.setSystemTime(now + 2 * DAY);
    expect(await getAvailableEditionTransitions(created.id)).toEqual(["registration_open"]);
    const opened = await transitionEdition(created.id, "registration_open", "usr_000");
    expect(opened.status).toBe("registration_open");
    await expect(
      transitionEdition(created.id, "registration_closed", "usr_000"),
    ).rejects.toThrow(/date and prerequisite/i);

    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(
      audit.some(
        (entry) =>
          entry.action === "edition.phase_changed" &&
          entry.metadata.from === "draft" &&
          entry.metadata.to === "registration_open",
      ),
    ).toBe(true);
  });

  it("publishes a commitment only while registration is open", async () => {
    await loadSnapshot("registration_open");
    const edition = await getCurrentEdition();
    expect(edition).not.toBeNull();

    const updated = await publishDrawCommitment(edition!.id, "usr_000");
    expect(updated.drawCommitment?.seedHash).toHaveLength(64);
    expect(updated.drawCommitment?.revealedSeed).toBeNull();
    const audit = readJson<AuditLogEntry[]>(storageKeys.audit, []);
    expect(audit.some((entry) => entry.action === "draw.commitment")).toBe(true);
  });

  it("runs the committed draw from the registration-closed snapshot", async () => {
    await loadSnapshot("registration_closed");
    const edition = await getCurrentEdition();
    expect(edition?.drawCommitment).not.toBeNull();

    const outcome = await runDraw(edition!.id, "usr_000");

    expect(outcome.result.selectedIds).toHaveLength(10);
    expect(outcome.refundsCreated).toBe(4);
    expect(readRefunds()).toHaveLength(4);
    expect(readRegistrations().filter((item) => item.status === "finalist")).toHaveLength(10);
  });

  it("never lets a new draft replace the current edition, but allows a deliberate promotion", async () => {
    const original = currentEdition();

    // Creating with isCurrent set must not steal current status from a live edition.
    const created = await createEdition(
      editionInput({ name: "Promote Me", slug: "promote-me", isCurrent: true }),
      "usr_000",
    );
    expect(created.isCurrent).toBe(false);
    expect((await getCurrentEdition())?.id).toBe(original.id);

    // The admin can still make it current on purpose through updateEdition.
    const promoted = await updateEdition(created.id, { isCurrent: true }, "usr_000");
    expect(promoted.isCurrent).toBe(true);
    expect((await getCurrentEdition())?.id).toBe(created.id);
  });

  afterEach(() => {
    vi.useRealTimers();
  });
});
