import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as founderService from "@/services/founderService";
import * as editionService from "@/services/editionService";
import * as leaderboardService from "@/services/leaderboardService";
import * as newsService from "@/services/newsService";
import * as contestantService from "@/services/contestantService";
import { useHomeData } from "@/features/home/useHomeData";
import { usePublicContestant } from "@/features/contestants/usePublicContestant";
import { usePublicContestants } from "@/features/contestants/usePublicContestants";
import { currentEdition, freshSeed } from "../services/helpers";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function flushInitialLoad() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("public standings refresh", () => {
  it("refreshes featured standings without reloading the home page", async () => {
    freshSeed();
    const edition = currentEdition();
    const initialRows = await leaderboardService.getLeaderboard(edition.id);
    const refreshedRows = initialRows.map((row, index) =>
      index === 0 ? { ...row, votes: row.votes + 1 } : row,
    );
    const posts = await newsService.listPublishedNews();
    const founder = await founderService.getFounder();

    vi.spyOn(editionService, "getCurrentEdition").mockResolvedValue(edition);
    vi.spyOn(leaderboardService, "getLeaderboard")
      .mockResolvedValueOnce(initialRows)
      .mockResolvedValueOnce(refreshedRows);
    vi.spyOn(newsService, "listPublishedNews").mockResolvedValue(posts);
    vi.spyOn(founderService, "getFounder").mockResolvedValue(founder);
    vi.useFakeTimers();

    const { result } = renderHook(() => useHomeData());
    await flushInitialLoad();
    expect(result.current.featured[0]?.votes).toBe(initialRows[0]?.votes);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(result.current.featured[0]?.votes).toBe(refreshedRows[0]?.votes);
    expect(result.current.loading).toBe(false);
  });

  it("refreshes the gallery and reports background failures without clearing the last data", async () => {
    freshSeed();
    const edition = currentEdition();
    const initialRows = await contestantService.listPublicContestants(edition.id);
    const refreshedRows = initialRows.map((row, index) =>
      index === 0 ? { ...row, validVotes: row.validVotes + 1 } : row,
    );
    const listSpy = vi
      .spyOn(contestantService, "listPublicContestants")
      .mockResolvedValueOnce(initialRows)
      .mockResolvedValueOnce(refreshedRows)
      .mockRejectedValueOnce(new Error("Temporary refresh error"));
    vi.useFakeTimers();

    const { result, unmount } = renderHook(() => usePublicContestants(edition.id));
    await flushInitialLoad();
    expect(result.current.contestants[0]?.validVotes).toBe(initialRows[0]?.validVotes);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    expect(result.current.contestants[0]?.validVotes).toBe(refreshedRows[0]?.validVotes);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    expect(result.current.refreshError).toBe("Temporary refresh error");
    expect(result.current.contestants[0]?.validVotes).toBe(refreshedRows[0]?.validVotes);

    const callsBeforeUnmount = listSpy.mock.calls.length;
    unmount();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    expect(listSpy).toHaveBeenCalledTimes(callsBeforeUnmount);
  });

  it("refreshes a contestant profile's public vote count", async () => {
    freshSeed();
    const edition = currentEdition();
    const contestants = await contestantService.listPublicContestants(edition.id);
    const initial = contestants[0];
    if (!initial) throw new Error("Expected a seeded public contestant.");
    const refreshed = {
      ...initial,
      validVotes: initial.validVotes + 1,
    };
    vi.spyOn(contestantService, "getPublicContestant")
      .mockResolvedValueOnce(initial)
      .mockResolvedValueOnce(refreshed);
    vi.useFakeTimers();

    const { result } = renderHook(() =>
      usePublicContestant(edition.id, initial.contestantId),
    );
    await flushInitialLoad();
    expect(result.current.contestant?.validVotes).toBe(initial.validVotes);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(result.current.contestant?.validVotes).toBe(refreshed.validVotes);
  });
});
