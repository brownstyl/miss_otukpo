import { useCallback, useEffect, useState } from "react";
import { getPublicContestant } from "@/services/contestantService";
import type { PublicContestant } from "@/types/views";

export function usePublicContestant(editionId: string | null, contestantId: string | undefined) {
  const [contestant, setContestant] = useState<PublicContestant | null>(null);
  const [loading, setLoading] = useState(Boolean(editionId && contestantId));
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!editionId || !contestantId) {
      setContestant(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setContestant(await getPublicContestant(editionId, contestantId));
      setRefreshError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this contestant.");
    } finally {
      setLoading(false);
      setLoadedKey(`${editionId}:${contestantId}`);
    }
  }, [editionId, contestantId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const key = editionId && contestantId ? `${editionId}:${contestantId}` : null;
  const isLoading = loading || (key !== null && loadedKey !== key);
  const refreshStandings = useCallback(async () => {
    if (!editionId || !contestantId) return;
    try {
      setContestant(await getPublicContestant(editionId, contestantId));
      setRefreshError(null);
    } catch (err) {
      setRefreshError(
        err instanceof Error ? err.message : "Could not refresh the public standings.",
      );
    }
  }, [editionId, contestantId]);

  useEffect(() => {
    if (!editionId || !contestantId) return;
    const timer = window.setInterval(() => void refreshStandings(), 30_000);
    return () => window.clearInterval(timer);
  }, [editionId, contestantId, refreshStandings]);

  return { contestant, loading: isLoading, error, refreshError, reload };
}
