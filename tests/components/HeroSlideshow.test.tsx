import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroSlideshow } from "@/components/ui/HeroSlideshow";
import type { BackgroundSlide } from "@/components/ui/useSlidePlaylist";

/* jsdom implements no media engine; stub the two methods the playlist calls. */
const originalPlay = HTMLMediaElement.prototype.play;
const originalPause = HTMLMediaElement.prototype.pause;

beforeAll(() => {
  HTMLMediaElement.prototype.play = function play() {
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function pause() {
    /* no-op in tests */
  };
});

afterAll(() => {
  HTMLMediaElement.prototype.play = originalPlay;
  HTMLMediaElement.prototype.pause = originalPause;
});

function setMatchMedia(matches: (query: string) => boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: matches(query),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

function setSaveData(saveData: boolean | undefined) {
  Object.defineProperty(navigator, "connection", {
    configurable: true,
    get: () => (saveData === undefined ? undefined : { saveData }),
  });
}

const slides: BackgroundSlide[] = [
  { desktopSrc: "/media/reel/slide-01-desktop.mp4", mobileSrc: "/media/reel/slide-01-mobile.mp4" },
  { desktopSrc: "/media/reel/slide-02-desktop.mp4", mobileSrc: "/media/reel/slide-02-mobile.mp4" },
  { desktopSrc: "/media/reel/slide-03-desktop.mp4", mobileSrc: "/media/reel/slide-03-mobile.mp4" },
];

const baseProps = {
  slides,
  posterSrc: "/media/reel/slide-01-poster.jpg",
  slideMs: 10_000,
};

function videos(container: HTMLElement): HTMLVideoElement[] {
  return Array.from(container.querySelectorAll("video"));
}

function videoSources(container: HTMLElement): string[] {
  return videos(container).map((video) => video.getAttribute("src") ?? "");
}

function activeVideo(container: HTMLElement): HTMLVideoElement {
  const all = videos(container);
  const active = all.find((video) => video.className.includes("opacity-100")) ?? all[0];
  if (!active) throw new Error("Expected an active video element.");
  return active;
}

function idleVideo(container: HTMLElement): HTMLVideoElement {
  const idle = videos(container).find((video) => !video.className.includes("opacity-100"));
  if (!idle) throw new Error("Expected a preloaded idle video element.");
  return idle;
}

describe("HeroSlideshow", () => {
  beforeEach(() => {
    setMatchMedia(() => false);
    setSaveData(undefined);
    vi.useRealTimers();
  });

  it("paints the poster and loads only slide 1 up front", () => {
    const { container } = render(<HeroSlideshow {...baseProps} />);
    expect(container.querySelector("img")).toHaveAttribute("src", baseProps.posterSrc);
    expect(videoSources(container)).toEqual([slides[0]?.desktopSrc]);
  });

  it("preloads slide 2 only after slide 1 is ready, and never downloads every slide", () => {
    const { container } = render(<HeroSlideshow {...baseProps} />);
    fireEvent.canPlay(videos(container)[0] as HTMLVideoElement);
    expect(videoSources(container)).toEqual([slides[0]?.desktopSrc, slides[1]?.desktopSrc]);
    expect(videoSources(container)).not.toContain(slides[2]?.desktopSrc);
  });

  it("advances after the slide duration and loops back to slide 1", () => {
    vi.useFakeTimers();
    const { container } = render(<HeroSlideshow {...baseProps} />);
    fireEvent.canPlay(videos(container)[0] as HTMLVideoElement);

    // Slide 1 ready → slide 2 preloads in the idle slot, then becomes ready.
    fireEvent.canPlay(idleVideo(container));
    actAdvance(10_000);
    expect(activeVideo(container)).toHaveAttribute("src", slides[1]?.desktopSrc);

    // Slide 2 ready → slide 3 preloads, then becomes ready → advance to slide 3.
    fireEvent.canPlay(idleVideo(container));
    actAdvance(10_000);
    expect(activeVideo(container)).toHaveAttribute("src", slides[2]?.desktopSrc);

    // Last slide: the next advance wraps to slide 1.
    fireEvent.canPlay(idleVideo(container));
    actAdvance(10_000);
    expect(activeVideo(container)).toHaveAttribute("src", slides[0]?.desktopSrc);
  });

  it("chooses the mobile rendition below the breakpoint with matchMedia", () => {
    setMatchMedia((query) => query.includes("max-width: 767px"));
    const { container } = render(<HeroSlideshow {...baseProps} />);
    expect(videos(container)[0]).toHaveAttribute("src", slides[0]?.mobileSrc);
  });

  it("renders the poster only and requests no video under reduced motion", () => {
    setMatchMedia((query) => query.includes("prefers-reduced-motion"));
    const { container } = render(<HeroSlideshow {...baseProps} />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.innerHTML).not.toContain("/media/reel/slide-01-desktop.mp4");
    expect(container.querySelector("img")).toHaveAttribute("src", baseProps.posterSrc);
  });

  it("renders the poster only and requests no video with Data Saver on", () => {
    setSaveData(true);
    const { container } = render(<HeroSlideshow {...baseProps} />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", baseProps.posterSrc);
  });

  it("pauses when the tab is hidden", () => {
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, "pause");
    let visibility = "visible";
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => visibility,
    });
    const { container } = render(<HeroSlideshow {...baseProps} />);
    fireEvent.canPlay(videos(container)[0] as HTMLVideoElement);
    pauseSpy.mockClear();

    visibility = "hidden";
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(pauseSpy).toHaveBeenCalled();

    pauseSpy.mockRestore();
    visibility = "visible";
    Reflect.deleteProperty(document, "visibilityState");
  });

  it("falls back to the poster when a video fails, then to the supplied fallback", () => {
    const { container } = render(
      <HeroSlideshow {...baseProps} fallback={<span data-testid="stage-reel-fallback" />} />,
    );
    fireEvent.error(videos(container)[0] as HTMLVideoElement);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", baseProps.posterSrc);

    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(screen.getByTestId("stage-reel-fallback")).toBeInTheDocument();
  });

  it("toggles the pause control's accessible name", () => {
    render(<HeroSlideshow {...baseProps} />);
    fireEvent.click(screen.getByRole("button", { name: /pause background video/i }));
    expect(screen.getByRole("button", { name: /play background video/i })).toBeInTheDocument();
  });

  it("keeps the pause control outside the decorative subtree", () => {
    const { container } = render(<HeroSlideshow {...baseProps} />);
    const mediaBox = container.querySelector('[aria-hidden="true"]');
    const button = screen.getByRole("button", { name: /pause background video/i });
    expect(mediaBox?.contains(button)).toBe(false);
  });
});

function actAdvance(ms: number, extra?: () => void) {
  act(() => {
    vi.advanceTimersByTime(ms);
    extra?.();
  });
}
