import { useCallback, useEffect, useState } from "react";
import {
  getCurrentEdition,
  publishDrawCommitment,
  updateEdition,
} from "@/services/editionService";
import type { EditionInput } from "@/types/inputs";
import type { Edition } from "@/types/models";

export function useAdminEdition(actorId: string) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEdition(await getCurrentEdition());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the edition.");
    } finally {
      setLoading(false);
    }
  }, []);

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

  useEffect(() => {
    void reload();
  }, [reload]);

  return { edition, loading, saving, error, reload, save, publishCommitment };
}
