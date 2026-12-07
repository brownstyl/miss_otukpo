import { useCallback, useState } from "react";
import { loadSnapshot, resetDemoData } from "@/services/demoService";
import type { DemoPhase } from "@/types/views";

export function useDemoControls() {
  const [pending, setPending] = useState(false);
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

  return { pending, error, applyPhase, reset };
}
