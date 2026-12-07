import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { useEditionStore } from "@/store/editionStore";
import type { Edition } from "@/types/models";

export interface UseCurrentEditionResult {
  edition: Edition | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useCurrentEdition(): UseCurrentEditionResult {
  const edition = useEditionStore((state) => state.currentEdition);
  const setCurrentEdition = useEditionStore((state) => state.setCurrentEdition);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCurrentEdition(await getCurrentEdition());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the current edition.");
    } finally {
      setLoading(false);
    }
  }, [setCurrentEdition]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { edition, loading, error, reload };
}
