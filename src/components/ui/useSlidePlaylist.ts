import { useEffect, useRef, useState } from "react";

export interface BackgroundSlide {
  desktopSrc: string;
  mobileSrc: string;
}

const PHONE_QUERY = "(max-width: 767px)";

function mediaMatches(query: string): boolean {
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

function reportsSaveData(): boolean {
  if (typeof navigator === "undefined" || !("connection" in navigator)) return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: unknown } }).connection;
  return connection?.saveData === true;
}

/**
 * Drives the two-slot hero slide playlist: only slide 1 loads at first, the
 * next slide preloads into the idle slot while the active one plays, and the
 * list loops back to slide 1. Pauses on hidden tab, off-screen hero, reduced
 * motion, Data Saver, or an explicit pause.
 */
export function useSlidePlaylist(slides: BackgroundSlide[], slideMs: number) {
  const [reducedMotion, setReducedMotion] = useState(() =>
    mediaMatches("(prefers-reduced-motion: reduce)"),
  );
  const [saveData] = useState(reportsSaveData);
  const [isPhone, setIsPhone] = useState(() => mediaMatches(PHONE_QUERY));
  const [videoFailed, setVideoFailed] = useState(false);
  const [activeSlot, setActiveSlot] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [slotIndex, setSlotIndex] = useState<[number | null, number | null]>([
    slides.length > 0 ? 0 : null,
    null,
  ]);
  const [readyIndex, setReadyIndex] = useState<[number | null, number | null]>([null, null]);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([null, null]);
  const startedRef = useRef<number | null>(null);

  useEffect(() => {
    let media: MediaQueryList;
    try {
      media = window.matchMedia("(prefers-reduced-motion: reduce)");
    } catch {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    let media: MediaQueryList;
    try {
      media = window.matchMedia(PHONE_QUERY);
    } catch {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => setIsPhone(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setIsInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const slideCount = slides.length;
  const playable = slideCount > 0 && !reducedMotion && !saveData && !videoFailed;
  const activeReady = readyIndex[activeSlot] === activeIndex;
  const shouldPlay = playable && !isPaused && !isTabHidden && isInView;

  // Preload only slide N+1 into the idle slot once slide N is ready to play.
  useEffect(() => {
    if (!playable || !activeReady || slideCount <= 1) return;
    const idleSlot = 1 - activeSlot;
    const nextIndex = (activeIndex + 1) % slideCount;
    setSlotIndex((current) => {
      if (current[idleSlot] === nextIndex) return current;
      return idleSlot === 0 ? [nextIndex, current[1]] : [current[0], nextIndex];
    });
  }, [playable, activeReady, activeIndex, activeSlot, slideCount]);

  // Play only the active slot; keep the preloaded idle slot paused at frame 0.
  useEffect(() => {
    videoRefs.current.forEach((video, slot) => {
      if (!video) return;
      if (slot === activeSlot && shouldPlay) {
        if (startedRef.current !== activeIndex) {
          try {
            video.currentTime = 0;
          } catch {
            /* jsdom and some embedded engines do not implement seeking */
          }
          startedRef.current = activeIndex;
        }
        const started = video.play();
        if (started && typeof started.catch === "function") {
          started.catch(() => {
            /* autoplay blocked or interrupted: the poster stays visible */
          });
        }
      } else {
        video.pause();
      }
    });
  }, [shouldPlay, activeSlot, activeIndex]);

  // Advance after SLIDE_SECONDS of the active slide, looping back to slide 1.
  useEffect(() => {
    if (!playable || !shouldPlay || !activeReady || slideCount <= 1) return;
    const timer = window.setTimeout(() => {
      setActiveSlot((slot) => 1 - slot);
      setActiveIndex((index) => (index + 1) % slideCount);
    }, slideMs);
    return () => window.clearTimeout(timer);
  }, [playable, shouldPlay, activeReady, activeIndex, activeSlot, slideCount, slideMs]);

  const onReady = (slot: number, index: number) => {
    setReadyIndex((current) =>
      slot === 0 ? [index, current[1]] : [current[0], index],
    );
  };
  const onError = () => setVideoFailed(true);
  const togglePause = () => setIsPaused((paused) => !paused);

  return {
    isPhone,
    playable,
    shouldPlay,
    activeSlot,
    activeIndex,
    activeReady,
    slotIndex,
    readyIndex,
    isPaused,
    containerRef,
    videoRefs,
    onReady,
    onError,
    togglePause,
  };
}
