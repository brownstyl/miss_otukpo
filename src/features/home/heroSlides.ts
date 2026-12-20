/** Hero reel configuration: ten 10-second slides by default (see docs/07 §2). */
export const HERO_SLIDE_COUNT = 10;
export const HERO_SLIDE_SECONDS = 10;
export const HERO_TRANSITION_MS = 800;
export const HERO_POSTER_SRC = "/media/reel/slide-01-poster.jpg";

export interface HeroSlideSource {
  desktopSrc: string;
  mobileSrc: string;
}

function pad(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/**
 * Per-slide outputs produced by the local tooling under `public/media/reel/`.
 * They are git-ignored; when absent the hero falls back to the poster and then
 * to the on-brand stage reel.
 */
export function buildHeroSlides(count: number = HERO_SLIDE_COUNT): HeroSlideSource[] {
  return Array.from({ length: Math.max(1, count) }, (_, index) => ({
    desktopSrc: `/media/reel/slide-${pad(index)}-desktop.mp4`,
    mobileSrc: `/media/reel/slide-${pad(index)}-mobile.mp4`,
  }));
}

export const HERO_SLIDES: HeroSlideSource[] = buildHeroSlides();
