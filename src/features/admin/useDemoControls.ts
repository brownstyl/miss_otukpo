import { useCallback, useState, useSyncExternalStore } from "react";
import {
  addFakeVote,
  loadSnapshot,
  resetDemoData,
  switchDemoRole,
} from "@/services/demoService";
import {
  FIXED_DEMO_SEED,
  getDemoSettings,
  saveDemoSettings,
} from "@/services/demoSettings";
import {
  armMockFailure,
  isMockFailureArmed,
  subscribeMockFailure,
} from "@/services/mockFailure";
import type { DemoPhase, DemoRole } from "@/types/views";

export function useDemoControls() {
  const [pending, setPending] = useState(false);
  const [actionPending, setActionPending] = useState(false);
  const [fixedSeed, setFixedSeed] = useState(() => getDemoSettings().fixedSeed);
  const failureArmed = useSyncExternalStore(
    subscribeMockFailure,
    isMockFailureArmed,
    () => false,
  );
  const [error, setError] = useState<string | null>(null);

  const applyPhase = useCallback(async (phase: DemoPhase) => {
    setPending(true);
    setError(null);
    try {
      await loadSnapshot(phase);
      window.location.assign("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load that demo snapshot.");
      setPending(false);
    }
  }, []);

  const reset = useCallback(async () => {
    setPending(true);
    setError(null);
    try {
      await resetDemoData();
      window.location.assign("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the demo.");
      setPending(false);
    }
  }, []);

  const switchRole = useCallback(async (role: DemoRole) => {
    setActionPending(true);
    setError(null);
    try {
      await switchDemoRole(role);
      window.location.assign(role === "admin" ? "/admin" : role === "contestant" ? "/me" : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not switch the demo role.");
      setActionPending(false);
    }
  }, []);

  const addVote = useCallback(async () => {
    setActionPending(true);
    setError(null);
    try {
      await addFakeVote();
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add a fake vote.");
      setActionPending(false);
    }
  }, []);

  const toggleFixedSeed = useCallback(() => {
    const next = !fixedSeed;
    saveDemoSettings({ fixedSeed: next });
    setFixedSeed(next);
  }, [fixedSeed]);

  const armFailure = useCallback(() => {
    armMockFailure();
  }, []);

  return {
    pending,
    actionPending,
    fixedSeed,
    failureArmed,
    error,
    fixedSeedValue: FIXED_DEMO_SEED,
    applyPhase,
    reset,
    switchRole,
    addVote,
    toggleFixedSeed,
    armFailure,
  };
}
