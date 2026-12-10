import { useCallback, useEffect, useRef, useState } from "react";
import {
  createEdition,
  getCurrentEdition,
  listEditions,
  publishDrawCommitment,
  updateEdition,
} from "@/services/editionService";
import {
  getAvailableEditionTransitions,
  transitionEdition,
} from "@/services/editionPhaseService";
import type { ManualEditionTransition } from "@/domain/editionLifecycle";
import type { EditionInput } from "@/types/inputs";
import type { Edition, EditionId } from "@/types/models";

export function useAdminEdition(actorId: string) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [editions, setEditions] = useState<Edition[]>([]);
  const [transitions, setTransitions] = useState<ManualEditionTransition[]>([]);
  const selectedId = useRef<EditionId | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allEditions, current] = await Promise.all([listEditions(), getCurrentEdition()]);
      setEditions(allEditions);
      const selected =
        allEditions.find((item) => item.id === selectedId.current) ??
        current ??
        allEditions[0] ??
        null;
      selectedId.current = selected?.id ?? null;
      setEdition(selected);
      setTransitions(
        selected ? await getAvailableEditionTransitions(selected.id) : [],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the edition.");
    } finally {
      setLoading(false);
    }
  }, []);

  const selectEdition = useCallback((id: EditionId) => {
    selectedId.current = id;
    const selected = editions.find((item) => item.id === id) ?? null;
    setEdition(selected);
    if (!selected) {
      setTransitions([]);
      return;
    }
    void getAvailableEditionTransitions(id)
      .then(setTransitions)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load phase transitions.");
      });
  }, [editions]);

  const save = useCallback(
    async (input: EditionInput): Promise<boolean> => {
      if (!edition) return false;
      setSaving(true);
      setError(null);
      try {
        await updateEdition(edition.id, input, actorId);
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not save the edition.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [actorId, edition, reload],
  );

  const create = useCallback(
    async (input: EditionInput): Promise<boolean> => {
      setSaving(true);
      setError(null);
      try {
        const created = await createEdition(input, actorId);
        selectedId.current = created.id;
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not create the edition.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [actorId, reload],
  );

  const publishCommitment = useCallback(async (): Promise<boolean> => {
    if (!edition) return false;
    setSaving(true);
    setError(null);
    try {
      await publishDrawCommitment(edition.id, actorId);
      await reload();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish the commitment.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [actorId, edition, reload]);

  const transition = useCallback(
    async (status: ManualEditionTransition): Promise<boolean> => {
      if (!edition) return false;
      setSaving(true);
      setError(null);
      try {
        await transitionEdition(edition.id, status, actorId);
        await reload();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not change the edition phase.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [actorId, edition, reload],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    edition,
    editions,
    transitions,
    loading,
    saving,
    error,
    reload,
    selectEdition,
    save,
    create,
    publishCommitment,
    transition,
  };
}
