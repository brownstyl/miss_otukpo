import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const PHONE_QUERY = "(max-width: 767px)";

type PosterState = "loading" | "ready" | "failed";
type VideoState = "idle" | "ready" | "failed";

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

interface BackgroundVideoProps {
  desktopSrc: string;
  mobileSrc: string;
  posterSrc: string;
  /**
   * Rendered when even the poster cannot load. The hero passes the stage reel
   * here so a fresh clone with no media still shows something on-brand.
   */
  fallback?: ReactNode;
  className?: string;
}

/**
 * Decorative background video with a poster-first paint and a silent fallback
 * chain: video → poster → `fallback` (or a brand gradient). It renders no text,
 * carries no audio, and never loads the video when motion is reduced or the
 * visitor has Data Saver on. Generic: imports only `lib` and React.
 */
export function BackgroundVideo({
  desktopSrc,
  mobileSrc,
  posterSrc,
  fallback,
  className,
}: BackgroundVideoProps) {
  const [reducedMotion, setReducedMotion] = useState(() => mediaMatches("(prefers-reduced-motion: reduce)"));
  const [saveData] = useState(reportsSaveData);
  const [isPhone, setIsPhone] = useState(() => mediaMatches(PHONE_QUERY));
  const [posterState, setPosterState] = useState<PosterState>("loading");
  const [videoState, setVideoState] = useState<VideoState>("idle");
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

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

  const shouldLoadVideo = !reducedMotion && !saveData;
  const shouldPlay =
    shouldLoadVideo && videoState !== "failed" && !isPaused && !isTabHidden && isInView;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (shouldPlay) {
      const started = video.play();
      if (started && typeof started.catch === "function") {
        started.catch(() => {
          /* autoplay blocked or interrupted: the poster stays visible */
        });
      }
    } else {
      video.pause();
    }
  }, [shouldPlay, videoState]);

  // Chain: video -> poster -> fallback. A missing poster must NOT hide a working
  // video, so the fallback only renders when no video can be used and the poster
  // has also failed (or the video is suppressed by motion/save-data).
  const videoUsable = shouldLoadVideo && videoState !== "failed";
  const showFallback = posterState === "failed" && !videoUsable;

  const media = showFallback ? (
    fallback ?? <div className="h-full w-full bg-gradient-to-br from-forest-950 via-forest-900 to-forest-700" />
  ) : (
    <>
      {posterState !== "failed" ? (
        <img
          src={posterSrc}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onLoad={() => setPosterState("ready")}
          onError={() => setPosterState("failed")}
        />
      ) : null}
      {videoUsable ? (
        <video
          ref={videoRef}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
            videoState === "ready" ? "opacity-100" : "opacity-0",
          )}
          src={isPhone ? mobileSrc : desktopSrc}
          poster={posterState === "failed" ? undefined : posterSrc}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          onCanPlay={() => setVideoState("ready")}
          onError={() => setVideoState("failed")}
        />
      ) : null}
    </>
  );

  return (
    <div ref={containerRef} className={cn("absolute inset-0 overflow-hidden", className)}>
      {/* The media itself is decorative; the pause control below is not. */}
      <div aria-hidden="true" className="absolute inset-0">
        {media}
      </div>

      {shouldLoadVideo && videoState !== "failed" ? (
        <button
          type="button"
          onClick={() => setIsPaused((paused) => !paused)}
          aria-label={isPaused ? "Play background video" : "Pause background video"}
          className="pointer-events-auto absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-brand/25 bg-forest-950/55 text-on-brand backdrop-blur transition-colors hover:border-gold-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950 sm:bottom-6 sm:right-6"
        >
          {isPaused ? (
            <Play className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  );
}
