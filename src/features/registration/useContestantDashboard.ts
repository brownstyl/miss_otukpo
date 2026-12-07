import { useCallback, useEffect, useState } from "react";
import { getCurrentEdition, listEditions } from "@/services/editionService";
import { getProfileForUser } from "@/services/authService";
import { getMyRegistration } from "@/services/registrationService";
import { getLeaderboard } from "@/services/leaderboardService";
import {
  getPaymentForRegistration,
  getRefundForRegistration,
} from "@/services/paymentService";
import type { ContestantProfile, Edition, Payment, Refund, Registration } from "@/types/models";
import type { LeaderboardRow } from "@/types/views";

export function useContestantDashboard(userId: string | null) {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [profile, setProfile] = useState<ContestantProfile | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [refund, setRefund] = useState<Refund | null>(null);
  const [leaderboardRow, setLeaderboardRow] = useState<LeaderboardRow | null>(null);
  const [carriedOverEdition, setCarriedOverEdition] = useState<Edition | null>(null);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [nextEdition, nextProfile, editions] = await Promise.all([
        getCurrentEdition(),
        getProfileForUser(userId),
        listEditions(),
      ]);
      setEdition(nextEdition);
      setProfile(nextProfile);

      let nextRegistration: Registration | null = null;
      if (nextEdition && nextProfile) {
        nextRegistration = await getMyRegistration(nextEdition.id, nextProfile.id);
      }
      setRegistration(nextRegistration);

      if (nextRegistration) {
        const [nextPayment, nextRefund] = await Promise.all([
          getPaymentForRegistration(nextRegistration.id),
          getRefundForRegistration(nextRegistration.id),
        ]);
        setPayment(nextPayment);
        setRefund(nextRefund);
      } else {
        setPayment(null);
        setRefund(null);
      }

      if (nextEdition && nextRegistration && nextRegistration.status === "finalist") {
        const finalistId = nextRegistration.contestantId;
        const rows = await getLeaderboard(nextEdition.id);
        setLeaderboardRow(
          rows.find((row) => row.contestantId === finalistId) ?? null,
        );
      } else {
        setLeaderboardRow(null);
      }

      const carriedOverId = nextRegistration?.carriedOverToEditionId ?? null;
      setCarriedOverEdition(
        carriedOverId
          ? editions.find((item) => item.id === carriedOverId) ?? null
          : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const refreshLeaderboard = useCallback(async () => {
    if (!edition || !registration || registration.status !== "finalist") return;
    const rows = await getLeaderboard(edition.id);
    setLeaderboardRow(
      rows.find((row) => row.contestantId === registration.contestantId) ?? null,
    );
  }, [edition, registration]);

  return {
    edition,
    profile,
    registration,
    payment,
    refund,
    leaderboardRow,
    carriedOverEdition,
    loading,
    error,
    reload,
    refreshLeaderboard,
  };
}
