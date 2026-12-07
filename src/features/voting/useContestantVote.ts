import { useCallback, useEffect, useState } from "react";
import {
  castVote,
  getVoteEligibility,
  requestOtp,
  verifyOtp,
} from "@/services/votingService";
import type { VoteEligibility } from "@/services/votingService";
import type { Edition, VoterVerification } from "@/types/models";

export type VoteStep = "phone" | "code" | "confirm" | "blocked" | "success";

export function useContestantVote(input: {
  edition: Edition;
  contestantId: string;
  onVoted?: () => void;
}) {
  const { edition, contestantId, onVoted } = input;
  const [step, setStep] = useState<VoteStep>("phone");
  const [verification, setVerification] = useState<VoterVerification | null>(null);
  const [phone, setPhone] = useState("");
  const [phoneLast4, setPhoneLast4] = useState<string | null>(null);
  const [eligibility, setEligibility] = useState<VoteEligibility | null>(null);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [resendAt, setResendAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!resendAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, [resendAt]);

  const resendRemaining = resendAt ? Math.max(0, Math.ceil((resendAt - now) / 1_000)) : 0;

  const requestCode = useCallback(
    async (value: string) => {
      setPending(true);
      setError(null);
      try {
        const result = await requestOtp({ editionId: edition.id, phone: value });
        setPhone(value);
        setVerification(result.verification);
        setPhoneLast4(result.verification.phoneLast4);
        setDemoCode(result.demoCode);
        setResendAt(Date.now() + 30_000);
        setStep("code");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not send the code.");
      } finally {
        setPending(false);
      }
    },
    [edition.id],
  );

  const verifyCode = useCallback(
    async (code: string) => {
      if (!verification) return;
      setPending(true);
      setError(null);
      try {
        const verified = await verifyOtp({ verificationId: verification.id, code });
        setVerification(verified);
        const view = await getVoteEligibility({
          editionId: edition.id,
          contestantId,
          verificationId: verified.id,
        });
        setEligibility(view);
        setStep(view.allowed ? "confirm" : "blocked");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not verify the code.");
      } finally {
        setPending(false);
      }
    },
    [contestantId, edition.id, verification],
  );

  const confirmVote = useCallback(async () => {
    if (!verification) return;
    setPending(true);
    setError(null);
    try {
      await castVote({ editionId: edition.id, contestantId, verificationId: verification.id });
      setStep("success");
      onVoted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cast the vote.");
    } finally {
      setPending(false);
    }
  }, [contestantId, edition.id, onVoted, verification]);

  const reset = useCallback(() => {
    setStep("phone");
    setVerification(null);
    setPhone("");
    setPhoneLast4(null);
    setEligibility(null);
    setDemoCode(null);
    setError(null);
    setResendAt(null);
  }, []);

  return {
    step,
    verification,
    phone,
    phoneLast4,
    eligibility,
    demoCode,
    error,
    pending,
    resendRemaining,
    requestCode,
    verifyCode,
    confirmVote,
    reset,
  };
}
