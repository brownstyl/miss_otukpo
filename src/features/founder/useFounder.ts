import { useCallback, useEffect, useState } from "react";
import { getFounder } from "@/services/founderService";
import { useContentStore } from "@/store/contentStore";
import type { FounderProfile } from "@/types/models";

export function useFounder() {
  const founder = useContentStore((state) => state.founder);
  const setFounder = useContentStore((state) => state.setFounder);
  const [loading, setLoading] = useState(!founder);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setFounder(await getFounder());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the founder profile.");
    } finally {
      setLoading(false);
    }
  }, [setFounder]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { founder, loading, error, reload };
}

export type { FounderProfile };
