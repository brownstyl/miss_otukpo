import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition, getEdition, publishDrawCommitment } from "@/services/editionService";
import { runDraw } from "@/services/drawService";
import { countOverrides, listAudit } from "@/services/auditService";
import type { AdminDrawOutcome } from "@/features/admin/drawTypes";
import type { Edition } from "@/types/models";

export function useAdminDraw(actorId: string, editionId?: string) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [drawRun, setDrawRun] = useState(false);
  const [overrideCount, setOverrideCount] = useState(0);
  const [lastDraw, setLastDraw] = useState<AdminDrawOutcome | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const current = editionId ? await getEdition(editionId) : await getCurrentEdition();
    setEdition(current);
    if (!current) {
      setDrawRun(false);
      setOverrideCount(0);
      return;
    }
    const [overrides, audit] = await Promise.all([
      countOverrides(current.id),
      listAudit(),
    ]);
    setOverrideCount(overrides);
    setDrawRun(
      audit.some(
        (entry) =>
          entry.editionId === current.id &&
          (entry.action === "draw.run" || entry.action === "draw.override"),
      ),
    );
  }, [editionId]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the draw state.");
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const publishCommitment = useCallback(async (): Promise<boolean> => {
    if (!edition) return false;
    setPending(true);
    setError(null);
    try {
      await publishDrawCommitment(edition.id, actorId);
      await refresh();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish the commitment.");
      return false;
    } finally {
      setPending(false);
    }
  }, [actorId, edition, refresh]);

  const run = useCallback(
    async (reason?: string): Promise<boolean> => {
      if (!edition) return false;
      setPending(true);
      setError(null);
      try {
        const outcome = await runDraw(edition.id, actorId, reason);
        setLastDraw(outcome);
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not run the draw.");
        return false;
      } finally {
        setPending(false);
      }
    },
    [actorId, edition, refresh],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    edition,
    drawRun,
    overrideCount,
    lastDraw,
    loading,
    pending,
    error,
    reload,
    publishCommitment,
    run,
  };
}
