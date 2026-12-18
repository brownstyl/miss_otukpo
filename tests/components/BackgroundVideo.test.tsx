import { fireEvent, render, screen } from "@testing-library/react";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { BackgroundVideo } from "@/components/ui/BackgroundVideo";

/**
 * jsdom has no media engine: play() and pause() throw "Not implemented". Stub
 * them for this file only, so the stubs cannot mask behaviour elsewhere. The
 * component still exercises its own `.catch()` path when play() rejects.
 */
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

const props = {
  desktopSrc: "/media/hero-desktop.mp4",
  mobileSrc: "/media/hero-mobile.mp4",
  posterSrc: "/media/hero-poster.jpg",
};

describe("BackgroundVideo", () => {
  beforeEach(() => {
    setMatchMedia(() => false);
    setSaveData(undefined);
  });

  // No vi.restoreAllMocks() here: it would undo the beforeAll media stubs,
  // which must survive for the whole file. Mock restoration is not used anyway.

  it("renders the video with every required attribute and a pause control", () => {
    const { container } = render(<BackgroundVideo {...props} />);
    const video = container.querySelector("video") as HTMLVideoElement;
    expect(video).not.toBeNull();
    // React sets `muted` as a property, so assert the property, not the attribute.
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute("loop");
    expect(video).toHaveAttribute("playsinline");
    expect(video).toHaveAttribute("preload", "metadata");
    expect(video).toHaveAttribute("poster", props.posterSrc);
    expect(video).toHaveAttribute("src", props.desktopSrc);
    expect(screen.getByRole("button", { name: /pause background video/i })).toBeInTheDocument();
  });

  it("is decorative, but keeps the pause control reachable", () => {
    const { container } = render(<BackgroundVideo {...props} />);
    const mediaBox = container.querySelector('[aria-hidden="true"]');
    expect(mediaBox).not.toBeNull();
    // The control must NOT live inside the hidden subtree (WCAG 2.2.2).
    const button = screen.getByRole("button", { name: /pause background video/i });
    expect(mediaBox?.contains(button)).toBe(false);
  });

  it("shows the poster first, before the video can play", () => {
    const { container } = render(<BackgroundVideo {...props} />);
    const poster = container.querySelector("img");
    expect(poster).toHaveAttribute("src", props.posterSrc);
  });

  it("does not render or request the video when reduced motion is set", () => {
    setMatchMedia((query) => query.includes("prefers-reduced-motion"));
    const { container } = render(<BackgroundVideo {...props} />);
    expect(container.querySelector("video")).toBeNull();
    expect(screen.queryByRole("button", { name: /background video/i })).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", props.posterSrc);
  });

  it("never requests the video source when reduced motion is set", () => {
    setMatchMedia((query) => query.includes("prefers-reduced-motion"));
    const { container } = render(<BackgroundVideo {...props} />);
    // No <video> means no request is made for either rendition.
    expect(container.innerHTML).not.toContain(props.desktopSrc);
    expect(container.innerHTML).not.toContain(props.mobileSrc);
  });

  it("does not render or request the video when Data Saver is on", () => {
    setSaveData(true);
    const { container } = render(<BackgroundVideo {...props} />);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", props.posterSrc);
  });

  it("plays the video when the connection API is absent", () => {
    setSaveData(undefined);
    const { container } = render(<BackgroundVideo {...props} />);
    expect(container.querySelector("video")).not.toBeNull();
  });

  it("loads the mobile rendition below the breakpoint", () => {
    setMatchMedia((query) => query.includes("max-width: 767px"));
    const { container } = render(<BackgroundVideo {...props} />);
    expect(container.querySelector("video")).toHaveAttribute("src", props.mobileSrc);
  });

  it("keeps the video when only the poster is missing", () => {
    const { container } = render(
      <BackgroundVideo {...props} fallback={<span data-testid="stage-reel-fallback" />} />,
    );
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    // Video is still usable, so the fallback must NOT replace it.
    expect(screen.queryByTestId("stage-reel-fallback")).toBeNull();
    expect(container.querySelector("video")).not.toBeNull();
  });

  it("falls back to the supplied fallback when poster and video both fail", () => {
    const { container } = render(
      <BackgroundVideo {...props} fallback={<span data-testid="stage-reel-fallback" />} />,
    );
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    fireEvent.error(container.querySelector("video") as HTMLVideoElement);
    expect(screen.getByTestId("stage-reel-fallback")).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
  });

  it("falls back to a brand gradient when poster and video fail and no fallback is given", () => {
    const { container } = render(<BackgroundVideo {...props} />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    fireEvent.error(container.querySelector("video") as HTMLVideoElement);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".bg-gradient-to-br")).not.toBeNull();
  });

  it("drops the video and keeps the poster when the video fails", () => {
    const { container } = render(<BackgroundVideo {...props} />);
    fireEvent.error(container.querySelector("video") as HTMLVideoElement);
    expect(container.querySelector("video")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", props.posterSrc);
  });

  it("toggles the pause control's accessible name", () => {
    render(<BackgroundVideo {...props} />);
    const button = screen.getByRole("button", { name: /pause background video/i });
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: /play background video/i })).toBeInTheDocument();
  });
});
