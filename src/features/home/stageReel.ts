export type StageSceneId =
  | "curtain-call"
  | "runway"
  | "spotlight"
  | "crowd"
  | "confetti"
  | "crown";

export interface StageClip {
  id: string;
  /** Internal name for docs and debugging; never shown as visible UI copy. */
  title: string;
  /** Which illustrated fallback scene backs this clip. */
  scene: StageSceneId;
  /**
   * Optional real footage. Leave null to use the illustrated stage scene.
   * To use licensed video, drop files under `public/stage/` and set e.g.
   * `source: "/stage/runway-walk.mp4"`. Clips are always muted and loop, so
   * no audio autoplay policy interferes. See docs/07-ui-ux-design.md §5.
   */
  source: string | null;
}

/** Ten seconds per view: long enough to read a scene, short enough to keep moving. */
export const STAGE_CLIP_DURATION_MS = 10_000;

export const STAGE_CLIPS: readonly StageClip[] = [
  { id: "stage-01", title: "Opening curtain", scene: "curtain-call", source: null },
  { id: "stage-02", title: "Runway walk", scene: "runway", source: null },
  { id: "stage-03", title: "Spotlight moment", scene: "spotlight", source: null },
  { id: "stage-04", title: "Crowd cheering", scene: "crowd", source: null },
  { id: "stage-05", title: "Confetti drop", scene: "confetti", source: null },
  { id: "stage-06", title: "The crown", scene: "crown", source: null },
];
