import { useCallback, useEffect, useState } from "react";
import { countOverrides, listAudit } from "@/services/auditService";
import { getCurrentEdition, listEditions } from "@/services/editionService";
import type { AuditLogEntry } from "@/types/audit";
import type { Edition } from "@/types/models";

export function useAdminAudit() {
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [edition, setEdition] = useState<Edition | null>(null);
  const [overrideCount, setOverrideCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [audit, allEditions, current] = await Promise.all([
        listAudit(),
        listEditions(),
        getCurrentEdition(),
      ]);
      setEntries(audit);
      setEditions(allEditions);
      setEdition(current);
      setOverrideCount(current ? await countOverrides(current.id) : 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the audit log.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { entries, editions, edition, overrideCount, loading, error, reload };
}
