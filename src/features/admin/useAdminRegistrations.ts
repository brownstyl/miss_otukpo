import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { listAdminRegistrations } from "@/services/adminService";
import { exitRegistration } from "@/services/registrationService";
import type { Edition } from "@/types/models";
import type { AdminRegistrationRow } from "@/types/views";

export function useAdminRegistrations(actorId: string) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [rows, setRows] = useState<AdminRegistrationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const current = await getCurrentEdition();
    setEdition(current);
    setRows(current ? await listAdminRegistrations(current.id) : []);
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the registrations.");
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const exit = useCallback(
    async (
      registrationId: string,
      status: "withdrawn" | "disqualified",
      reason: string,
    ): Promise<boolean> => {
      setPending(true);
      setError(null);
      try {
        await exitRegistration({ registrationId, status, reason }, actorId);
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not update the registration.");
        return false;
      } finally {
        setPending(false);
      }
    },
    [actorId, refresh],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { edition, rows, loading, pending, error, reload, exit };
}
