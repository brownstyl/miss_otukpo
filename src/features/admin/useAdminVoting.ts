import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { getEditionStats, listAdminRegistrations, listAdminVotes } from "@/services/adminService";
import { getLeaderboard } from "@/services/leaderboardService";
import { listAudit } from "@/services/auditService";
import {
  confirmThreshold,
  previewThreshold,
  resolveNoQualifier,
} from "@/services/resultsService";
import { getWinnerForEdition, previewWinner, announceWinner } from "@/services/winnerService";
import { invalidateVote } from "@/services/votingService";
import type { ThresholdResult } from "@/domain/threshold";
import type { WinnerResult } from "@/domain/winner";
import type { Edition, Winner } from "@/types/models";
import type { AdminVoteRow, EditionStats, LeaderboardRow } from "@/types/views";

export interface NoQualifierInput {
  resolution: Edition["noQualifierResolution"];
  reason: string;
  newThreshold?: number;
  newVotingClosesAt?: string;
}

export function useAdminVoting(actorId: string) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [stats, setStats] = useState<EditionStats | null>(null);
  const [votes, setVotes] = useState<AdminVoteRow[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [threshold, setThreshold] = useState<ThresholdResult | null>(null);
  const [thresholdConfirmed, setThresholdConfirmed] = useState(false);
  const [winnerPreview, setWinnerPreview] = useState<WinnerResult | null>(null);
  const [winner, setWinner] = useState<Winner | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const current = await getCurrentEdition();
    setEdition(current);
    if (!current) {
      setStats(null);
      setVotes([]);
      setLeaderboard([]);
      setNames({});
      setThreshold(null);
      setThresholdConfirmed(false);
      setWinnerPreview(null);
      setWinner(null);
      return;
    }

    const [nextStats, nextVotes, board, registrations, audit, nextWinner] =
      await Promise.all([
        getEditionStats(current.id),
        listAdminVotes(current.id),
        getLeaderboard(current.id),
        listAdminRegistrations(current.id),
        listAudit(),
        getWinnerForEdition(current.id),
      ]);
    setStats(nextStats);
    setVotes(nextVotes);
    setLeaderboard(board);
    setNames(
      Object.fromEntries(
        registrations.map((row) => [
          row.registration.contestantId,
          row.profile?.displayName ?? "Contestant",
        ]),
      ),
    );
    const confirmed = audit.some(
      (entry) => entry.editionId === current.id && entry.action === "threshold.confirmed",
    );
    setThresholdConfirmed(confirmed);
    setWinner(nextWinner);

    const closePassed =
      current.status === "voting_closed" && Date.now() >= Date.parse(current.votingClosesAt);
    if (closePassed) {
      try {
        setThreshold(await previewThreshold(current.id));
      } catch {
        setThreshold(null);
      }
    } else {
      setThreshold(null);
    }

    if (confirmed) {
      try {
        setWinnerPreview(await previewWinner(current.id));
      } catch {
        setWinnerPreview(null);
      }
    } else {
      setWinnerPreview(null);
    }
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the voting control.");
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const runAction = useCallback(
    async (action: () => Promise<unknown>): Promise<boolean> => {
      setPending(true);
      setError(null);
      try {
        await action();
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "The action could not be completed.");
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const invalidate = useCallback(
    (voteId: string, reason: string) =>
      runAction(() => invalidateVote({ voteId, reason }, actorId)),
    [actorId, runAction],
  );

  const confirmVoteThreshold = useCallback(
    () => runAction(() => (edition ? confirmThreshold(edition.id, actorId) : Promise.resolve())),
    [actorId, edition, runAction],
  );

  const resolve = useCallback(
    (input: NoQualifierInput) =>
      runAction(() =>
        edition ? resolveNoQualifier(edition.id, input, actorId) : Promise.resolve(),
      ),
    [actorId, edition, runAction],
  );

  const announce = useCallback(
    (contestantId?: string, reason?: string) =>
      runAction(() =>
        edition ? announceWinner(edition.id, actorId, contestantId, reason) : Promise.resolve(),
      ),
    [actorId, edition, runAction],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    edition,
    stats,
    votes,
    leaderboard,
    names,
    threshold,
    thresholdConfirmed,
    winnerPreview,
    winner,
    loading,
    pending,
    error,
    reload,
    invalidate,
    confirmVoteThreshold,
    resolve,
    announce,
  };
}
