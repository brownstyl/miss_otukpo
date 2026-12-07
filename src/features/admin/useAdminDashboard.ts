import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { getEditionStats } from "@/services/adminService";
import { countOverrides, listAudit } from "@/services/auditService";
import type { Edition } from "@/types/models";
import type { EditionStats } from "@/types/views";

export function useAdminDashboard() {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [stats, setStats] = useState<EditionStats | null>(null);
  const [drawRun, setDrawRun] = useState(false);
  const [overrideCount, setOverrideCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getCurrentEdition();
      setEdition(current);
      if (!current) {
        setStats(null);
        setDrawRun(false);
        setOverrideCount(0);
        return;
      }
      const [nextStats, audit, overrides] = await Promise.all([
        getEditionStats(current.id),
        listAudit(),
        countOverrides(current.id),
      ]);
      setStats(nextStats);
      setDrawRun(
        audit.some(
          (entry) => entry.editionId === current.id && entry.action === "draw.run",
        ),
      );
      setOverrideCount(overrides);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { edition, stats, drawRun, overrideCount, loading, error, reload };
}
