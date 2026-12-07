import { useCallback, useEffect, useState } from "react";
import { listPublicContestants } from "@/services/contestantService";
import type { PublicContestant } from "@/types/views";

export function usePublicContestants(editionId: string | null) {
  const [contestants, setContestants] = useState<PublicContestant[]>([]);
  const [loading, setLoading] = useState(Boolean(editionId));
  const [loadedEditionId, setLoadedEditionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!editionId) {
      setContestants([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setContestants(await listPublicContestants(editionId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the contestants.");
    } finally {
      setLoading(false);
      setLoadedEditionId(editionId);
    }
  }, [editionId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const isLoading = loading || (editionId !== null && loadedEditionId !== editionId);
  return { contestants, loading: isLoading, error, reload };
}
