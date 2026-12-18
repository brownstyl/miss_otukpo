import { useCallback, useEffect, useRef, useState } from "react";
import { getCurrentEdition, listEditions } from "@/services/editionService";
import { listAdminRegistrations } from "@/services/adminService";
import { exitRegistration } from "@/services/registrationService";
import { inductWinner } from "@/services/inductionService";
import type { Edition } from "@/types/models";
import type { AdminRegistrationRow } from "@/types/views";

export function useAdminRegistrations(actorId: string) {
  const [editions, setEditions] = useState<Edition[]>([]);
  const [edition, setEdition] = useState<Edition | null>(null);
  const [editionId, setEditionId] = useState<string | null>(null);
  const [rows, setRows] = useState<AdminRegistrationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadRequest = useRef(0);
  const preferredEditionId = useRef<string | null>(null);

  const reload = useCallback(async (requestedEditionId?: string) => {
    const requestId = ++loadRequest.current;
    const targetEditionId = requestedEditionId ?? preferredEditionId.current;
    setLoading(true);
    setError(null);
    try {
      const [current, availableEditions] = await Promise.all([
        getCurrentEdition(),
        listEditions(),
      ]);
      const selected =
        availableEditions.find((item) => item.id === targetEditionId) ?? current;
      const registrations = selected
        ? await listAdminRegistrations(selected.id)
        : [];
      if (requestId !== loadRequest.current) return;
      setEditions(availableEditions);
      preferredEditionId.current = selected?.id ?? null;
      setEditionId(selected?.id ?? null);
      setEdition(selected);
      setRows(registrations);
    } catch (err) {
      if (requestId === loadRequest.current) {
        setError(err instanceof Error ? err.message : "Could not load the registrations.");
      }
    } finally {
      if (requestId === loadRequest.current) setLoading(false);
    }
  }, []);

  const selectEdition = useCallback((id: string) => {
    preferredEditionId.current = id;
    setEditionId(id);
    void reload(id);
  }, [reload]);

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
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not update the registration.");
        return false;
      } finally {
        setPending(false);
      }
    },
    [actorId, reload],
  );

  const induct = useCallback(
    async (contestantId: string): Promise<boolean> => {
      if (!editionId) return false;
      setPending(true);
      setError(null);
      try {
        await inductWinner(editionId, contestantId, actorId);
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not move the contestant to the Hall of Fame.");
        return false;
      } finally {
        setPending(false);
      }
    },
    [actorId, editionId, reload],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    edition,
    editions,
    editionId: editionId ?? edition?.id ?? "",
    setEditionId: selectEdition,
    rows,
    loading,
    pending,
    error,
    reload,
    exit,
    induct,
  };
}
