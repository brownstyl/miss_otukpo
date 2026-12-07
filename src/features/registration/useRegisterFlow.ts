import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition } from "@/services/editionService";
import { getMyRegistration, registerForEdition } from "@/services/registrationService";
import { payForRegistration } from "@/services/paymentService";
import { getProfileForUser } from "@/services/authService";
import type { ContestantProfile, Edition, Payment, Registration } from "@/types/models";

export function useRegisterFlow(userId: string | null) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [profile, setProfile] = useState<ContestantProfile | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(Boolean(userId));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [nextEdition, nextProfile] = await Promise.all([
        getCurrentEdition(),
        getProfileForUser(userId),
      ]);
      setEdition(nextEdition);
      setProfile(nextProfile);
      setRegistration(
        nextEdition && nextProfile
          ? await getMyRegistration(nextEdition.id, nextProfile.id)
          : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the registration flow.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const start = useCallback(async (): Promise<boolean> => {
    if (!edition || !profile) return false;
    setPending(true);
    setError(null);
    try {
      setRegistration(
        await registerForEdition({ editionId: edition.id, contestantId: profile.id }),
      );
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the registration.");
      return false;
    } finally {
      setPending(false);
    }
  }, [edition, profile]);

  const pay = useCallback(async (): Promise<boolean> => {
    if (!edition || !registration) return false;
    setPending(true);
    setError(null);
    try {
      const result = await payForRegistration(
        { registrationId: registration.id, amountMinor: edition.registrationFeeMinor },
        userId,
      );
      setRegistration(result.registration);
      setPayment(result.payment);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "The mock payment failed. Please retry.");
      return false;
    } finally {
      setPending(false);
    }
  }, [edition, registration, userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { edition, profile, registration, payment, loading, pending, error, reload, start, pay };
}
