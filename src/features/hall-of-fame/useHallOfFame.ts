import { useCallback, useEffect, useState } from "react";
import { listHallOfFame } from "@/services/hallOfFameService";
import type { HallOfFameEntry } from "@/types/views";

export function useHallOfFame() {
  const [entries, setEntries] = useState<HallOfFameEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEntries(await listHallOfFame());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the Hall of Fame.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { entries, loading, error, reload };
}
