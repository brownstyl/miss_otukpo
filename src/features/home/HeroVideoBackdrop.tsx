import { Pause, Play } from "lucide-react";
import { StageScene } from "@/features/home/StageScene";
import { STAGE_CLIP_DURATION_MS } from "@/features/home/stageReel";
import { useStageReel } from "@/features/home/useStageReel";
import { cn } from "@/lib/cn";

/**
 * The faded stage reel behind the landing hero. Six views cross-fade every ten
 * seconds. It is purely decorative: the hero heading, countdown, and CTAs stay
 * fully legible above it, motion can be paused, and reduced-motion visitors get
 * one still frame.
 */
export function HeroVideoBackdrop({ className }: { className?: string }) {
  const { clips, activeIndex, isPaused, reducedMotion, select, togglePause } = useStageReel();
  const canPlay = !reducedMotion;

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {/* Scene stack: only the active clip is visible; opacity transitions do the crossfade. */}
      <div aria-hidden="true" className="absolute inset-0">
        {clips.map((clip, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={clip.id}
              className={cn(
                "absolute inset-0 transition-opacity duration-[1600ms] ease-in-out",
                isActive ? "opacity-100" : "opacity-0",
              )}
              data-active={isActive}
            >
              {clip.source ? (
                <video
                  className="h-full w-full object-cover"
                  src={clip.source}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  autoPlay={canPlay}
                  aria-hidden="true"
                />
              ) : (
                <StageScene
                  scene={clip.scene}
                  tone="dark"
                  reduceMotion={reducedMotion}
                  idPrefix={clip.id}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Readability veils: bottom-weighted so text and timer keep AAA-ish local contrast. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/80 to-forest-950/40"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-forest-950/85 via-forest-950/40 to-transparent"
      />
      <div aria-hidden="true" className="absolute inset-0 stage-frame" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent"
      />

      {/* Controls: pause/play plus one dot per view, each with a generous hit area. */}
      <div className="pointer-events-auto absolute bottom-4 right-4 flex items-center gap-2 sm:bottom-6 sm:right-6">
        {canPlay ? (
          <button
            type="button"
            onClick={togglePause}
            aria-label={isPaused ? "Play the stage reel" : "Pause the stage reel"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-on-brand/25 bg-forest-950/55 text-on-brand backdrop-blur transition-colors hover:border-gold-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-950"
          >
            {isPaused ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
        <div className="flex items-center gap-1" role="group" aria-label="Choose a stage view">
          {clips.map((clip, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={clip.id}
                type="button"
                onClick={() => select(index)}
                aria-label={`Show view ${index + 1} of ${clips.length}`}
                aria-current={isActive ? "true" : undefined}
                className="inline-flex h-10 w-6 items-center justify-center focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    isActive ? "w-5 bg-gold-300" : "w-1.5 bg-on-brand/40 hover:bg-on-brand/70",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Screen-reader summary of what the reel shows; updates are not urgent. */}
      <p className="sr-only">
        Decorative stage montage, view {(activeIndex % clips.length) + 1} of {clips.length}, changing
        every {STAGE_CLIP_DURATION_MS / 1000} seconds. Pause is available on the hero.
      </p>
    </div>
  );
}
