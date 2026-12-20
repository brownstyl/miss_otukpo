import { Pause, Play } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { useSlidePlaylist, type BackgroundSlide } from "@/components/ui/useSlidePlaylist";
import { cn } from "@/lib/cn";

export interface HeroSlideshowProps {
  slides: BackgroundSlide[];
  posterSrc: string;
  slideMs: number;
  transitionMs?: number;
  /**
   * Rendered when the poster and every video path fail (fresh clone, missing
   * files). The hero passes the on-brand stage reel here.
   */
  fallback?: ReactNode;
  className?: string;
}

/**
 * Decorative hero slideshow: two stacked video slots that cross-fade through
 * the playlist every `slideMs`. Only slide 1 loads first, the next slide
 * preloads while the current one plays, and a compact icon-only pause control
 * satisfies WCAG 2.2.2 without adding visible chrome to the hero.
 */
export function HeroSlideshow({
  slides,
  posterSrc,
  slideMs,
  transitionMs = 800,
  fallback,
  className,
}: HeroSlideshowProps) {
  const [posterState, setPosterState] = useState<"loading" | "ready" | "failed">("loading");
  const playlist = useSlidePlaylist(slides, slideMs);
  const { activeSlot, slotIndex, isPhone, playable, isPaused } = playlist;

  const showFallback = posterState === "failed" && !playable;

  const sourceFor = (slot: number): string | null => {
    const index = slotIndex[slot];
    if (index === null || index === undefined) return null;
    const slide = slides[index];
    if (!slide) return null;
    return isPhone ? slide.mobileSrc : slide.desktopSrc;
  };

  return (
    <div ref={playlist.containerRef} className={cn("absolute inset-0 overflow-hidden", className)}>
      {/* The media itself is decorative; the pause control below is not. */}
      <div aria-hidden="true" className="absolute inset-0">
        {showFallback ? (
          fallback ?? <div className="h-full w-full bg-gradient-to-br from-forest-950 via-forest-900 to-forest-700" />
        ) : (
          <>
            {posterState !== "failed" ? (
              <img
                src={posterSrc}
                alt=""
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
                  playlist.activeReady && playable ? "opacity-0" : "opacity-100",
                )}
                onLoad={() => setPosterState("ready")}
                onError={() => setPosterState("failed")}
              />
            ) : null}
            {playable
              ? [0, 1].map((slot) => {
                  const src = sourceFor(slot);
                  if (!src) return null;
                  const index = slotIndex[slot];
                  const isActive = slot === activeSlot;
                  return (
                    <video
                      key={slot}
                      ref={(node) => {
                        playlist.videoRefs.current[slot] = node;
                      }}
                      data-slot={slot}
                      className={cn(
                        "absolute inset-0 h-full w-full object-cover",
                        isActive ? "opacity-100" : "opacity-0",
                      )}
                      style={{ transition: `opacity ${transitionMs}ms ease-in-out` }}
                      src={src}
                      muted
                      loop
                      playsInline
                      autoPlay={isActive}
                      preload="auto"
                      onCanPlay={() => {
                        if (index !== null && index !== undefined) playlist.onReady(slot, index);
                      }}
                      onError={playlist.onError}
                    />
                  );
                })
              : null}
          </>
        )}
      </div>

      {playable ? (
        <button
          type="button"
          onClick={playlist.togglePause}
          aria-label={isPaused ? "Play background video" : "Pause background video"}
          className="group pointer-events-auto absolute bottom-3 right-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
        >
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest-950/50 text-on-brand opacity-40 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </span>
        </button>
      ) : null}
    </div>
  );
}
