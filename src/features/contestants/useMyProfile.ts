import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { getProfileForUser, saveProfile, setProfilePublished } from "@/services/authService";
import { getMyRegistration } from "@/services/registrationService";
import type { ContestantProfile, Edition, Registration } from "@/types/models";
import type { ProfileInput } from "@/types/inputs";

export function useMyProfile(userId: string | null) {
  const [profile, setProfile] = useState<ContestantProfile | null>(null);
  const [edition, setEdition] = useState<Edition | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(Boolean(userId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [nextProfile, nextEdition] = await Promise.all([
        getProfileForUser(userId),
        getCurrentEdition(),
      ]);
      setProfile(nextProfile);
      setEdition(nextEdition);
      setRegistration(
        nextProfile && nextEdition
          ? await getMyRegistration(nextEdition.id, nextProfile.id)
          : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your profile.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const save = useCallback(
    async (input: ProfileInput, publish: boolean): Promise<ContestantProfile> => {
      if (!userId) throw new Error("You must be signed in.");
      setSaving(true);
      setError(null);
      try {
        await saveProfile(userId, input);
        const updated = await setProfilePublished(userId, publish);
        setProfile(updated);
        return updated;
      } finally {
        setSaving(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { profile, edition, registration, loading, saving, error, reload, save };
}
