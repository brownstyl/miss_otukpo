import { beforeEach, describe, expect, it } from "vitest";
import { getPublicContestant, listPublicContestants } from "@/services/contestantService";
import { currentEdition, freshSeed } from "./helpers";

describe("contestant service", () => {
  beforeEach(() => freshSeed());

  it("lists only public finalists and excludes not-selected registrations", async () => {
    const edition = currentEdition();
    const rows = await listPublicContestants(edition.id);

    expect(rows).toHaveLength(10);
    expect(rows.every((row) => row.registration.status === "finalist")).toBe(true);
    expect(rows[0]?.profile.displayName).toBe("Ada Sample");
    expect(rows[0]?.validVotes).toBe(142);
    expect(rows[0]?.isTrending).toBe(true);
    expect(rows.some((row) => row.profile.displayName === "Kemi Sample")).toBe(false);
  });

  it("returns a ranked public profile", async () => {
    const edition = currentEdition();
    const row = await getPublicContestant(edition.id, "cst_001");

    expect(row?.profile.displayName).toBe("Ada Sample");
    expect(row?.rank).toBe(1);
    expect(row?.meetsThreshold).toBe(true);
  });

  it("does not expose a not-selected contestant", async () => {
    const edition = currentEdition();
    expect(await getPublicContestant(edition.id, "cst_011")).toBeNull();
  });
});
