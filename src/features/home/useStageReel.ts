import { useCallback, useEffect, useState } from "react";
import { STAGE_CLIPS, STAGE_CLIP_DURATION_MS } from "@/features/home/stageReel";

function mediaQueryList(query: string): MediaQueryList | null {
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

/**
 * Drives the landing-page stage reel: advances every 10 s, pauses when the tab
 * is hidden, and starts paused for visitors who ask for reduced motion.
 * A static frame is still shown in that case, so the hero never looks broken.
 */
export function useStageReel() {
  const [reducedMotion, setReducedMotion] = useState(
    () => mediaQueryList("(prefers-reduced-motion: reduce)")?.matches ?? false,
  );
  const [isPaused, setIsPaused] = useState(
    () => mediaQueryList("(prefers-reduced-motion: reduce)")?.matches ?? false,
  );
  const [isHidden, setIsHidden] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const media = mediaQueryList("(prefers-reduced-motion: reduce)");
    if (!media) return;
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) setIsPaused(true);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const clipCount = STAGE_CLIPS.length;

  useEffect(() => {
    if (isPaused || isHidden || reducedMotion || clipCount <= 1) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % clipCount);
    }, STAGE_CLIP_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isPaused, isHidden, reducedMotion, clipCount]);

  const select = useCallback((index: number) => {
    setActiveIndex(((index % STAGE_CLIPS.length) + STAGE_CLIPS.length) % STAGE_CLIPS.length);
  }, []);

  const togglePause = useCallback(() => setIsPaused((paused) => !paused), []);

  return {
    clips: STAGE_CLIPS,
    activeIndex,
    isPaused,
    reducedMotion,
    select,
    togglePause,
  };
}
