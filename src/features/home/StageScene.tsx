import type { ReactNode } from "react";
import type { StageSceneId } from "@/features/home/stageReel";
import { cn } from "@/lib/cn";

interface SceneProps {
  tone: "light" | "dark";
  reduceMotion: boolean;
}

/** Builds url(#...) references scoped to one scene instance. */
type Ids = (name: string) => string;
type SceneParts = { ids: Ids };

const viewBox = "0 0 1600 720";
const preserve = "xMidYMid slice";

/** Shared stage floor, used by every scene for a consistent horizon line. */
function StageFloor({ ids }: SceneParts) {
  return (
    <ellipse cx="800" cy="640" rx="760" ry="120" fill={`url(#${ids("floorGleam")})`} opacity="0.55" />
  );
}

function Defs({ ids }: SceneParts) {
  return (
    <defs>
      <linearGradient id={ids("curtain")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0B1210" />
        <stop offset="100%" stopColor="#2B0F14" />
      </linearGradient>
      <linearGradient id={ids("stageLight")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E8D48A" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#E8D48A" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={ids("floorGleam")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#C9A227" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#C9A227" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={ids("silhouette")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#06120D" />
        <stop offset="100%" stopColor="#0B3D2E" />
      </linearGradient>
      <linearGradient id={ids("goldFabric")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F3E0A0" />
        <stop offset="45%" stopColor="#C9A227" />
        <stop offset="100%" stopColor="#8A5A0B" />
      </linearGradient>
      <radialGradient id={ids("spot")} cx="50%" cy="0%" r="75%">
        <stop offset="0%" stopColor="#FFF6D8" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#FFF6D8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={ids("glow")} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#E8D48A" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#E8D48A" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** A stylised contestant silhouette in a gown, used across scenes. */
function Figure({
  x,
  ids,
  scale = 1,
  flip = false,
  opacity = 1,
}: SceneParts & {
  x: number;
  scale?: number;
  flip?: boolean;
  opacity?: number;
}) {
  return (
    <g
      transform={`translate(${x} 0) scale(${flip ? -scale : scale} ${scale}) translate(${flip ? -160 : 0} 0)`}
      opacity={opacity}
    >
      <path
        d="M80 640 L104 420 Q108 380 120 340 Q116 300 128 262 Q132 200 152 190 Q172 200 176 262 Q188 300 184 340 Q196 380 200 420 L224 640 Q150 668 80 640 Z"
        fill={`url(#${ids("silhouette")})`}
      />
      <ellipse cx="152" cy="166" rx="24" ry="28" fill={`url(#${ids("silhouette")})`} />
      <path
        d="M128 250 Q152 236 176 250 Q170 262 152 262 Q134 262 128 250 Z"
        fill="#C9A227"
        opacity="0.7"
      />
      <path d="M96 640 Q152 656 208 640" stroke="#E8D48A" strokeOpacity="0.35" fill="none" strokeWidth="3" />
    </g>
  );
}

function CurtainCall({ ids }: SceneParts) {
  return (
    <>
      <rect width="1600" height="720" fill={`url(#${ids("curtain")})`} />
      <path d="M0 0 H320 Q280 300 360 720 H0 Z" fill="#1A0A0E" />
      <path d="M1600 0 H1280 Q1320 300 1240 720 H1600 Z" fill="#1A0A0E" />
      <path d="M0 0 H120 Q80 340 150 720 H0 Z" fill="#2B0F14" opacity="0.8" />
      <path d="M1600 0 H1480 Q1520 340 1450 720 H1600 Z" fill="#2B0F14" opacity="0.8" />
      <path d="M320 0 Q360 300 280 720 L1320 720 Q1240 300 1280 0 Z" fill="#0E1C16" />
      <path d="M0 0 H1600 V80 Q800 160 0 80 Z" fill="#3A1218" opacity="0.6" />
      <StageFloor ids={ids} />
      <Figure x={610} ids={ids} scale={0.9} />
      <Figure x={880} ids={ids} scale={0.9} flip />
    </>
  );
}

function Runway({ ids }: SceneParts) {
  return (
    <>
      <rect width="1600" height="720" fill="#0A1410" />
      <path d="M560 720 L690 200 H910 L1040 720 Z" fill={`url(#${ids("floorGleam")})`} opacity="0.45" />
      <path d="M690 200 H910 L1040 720 H560 Z" fill="none" stroke="#E8D48A" strokeOpacity="0.28" strokeWidth="2" />
      <ellipse cx="800" cy="300" rx="520" ry="280" fill={`url(#${ids("glow")})`} />
      <Figure x={716} ids={ids} scale={1.05} />
      <g opacity="0.55">
        <Figure x={260} ids={ids} scale={0.55} opacity={0.5} />
        <Figure x={1200} ids={ids} scale={0.55} flip opacity={0.5} />
      </g>
    </>
  );
}

function Spotlight({ ids }: SceneParts) {
  const beams = [420, 620, 800, 980, 1180];
  return (
    <>
      <rect width="1600" height="720" fill="#08120E" />
      {beams.map((x, index) => (
        <path
          key={x}
          d={`M${x} 0 L${x - 130} 720 H${x + 130} Z`}
          fill={`url(#${ids("stageLight")})`}
          opacity={0.22 + (index % 2) * 0.08}
        />
      ))}
      <ellipse cx="800" cy="640" rx="300" ry="60" fill="#E8D48A" opacity="0.22" />
      <ellipse cx="800" cy="360" rx="420" ry="420" fill={`url(#${ids("spot")})`} />
      <Figure x={716} ids={ids} scale={1.1} />
      <g fill="#E8D48A" opacity="0.65">
        <circle cx="560" cy="220" r="3" />
        <circle cx="1080" cy="180" r="2.5" />
        <circle cx="960" cy="300" r="2" />
        <circle cx="640" cy="360" r="2" />
      </g>
    </>
  );
}

function Crowd({ ids }: SceneParts) {
  const heads = Array.from({ length: 13 }, (_, index) => index);
  return (
    <>
      <rect width="1600" height="720" fill="#091410" />
      <ellipse cx="800" cy="260" rx="620" ry="300" fill={`url(#${ids("glow")})`} />
      <path d="M500 720 L600 260 H1000 L1100 720 Z" fill="#10241C" />
      <Figure x={716} ids={ids} scale={1} />
      {heads.map((index) => {
        const x = 60 + index * 122;
        const y = 620 + (index % 3) * 26;
        return (
          <g key={`head-${index}`} opacity={0.85}>
            <circle cx={x} cy={y} r="30" fill="#04100B" />
            <path d={`M${x - 46} 720 Q${x} ${y + 8} ${x + 46} 720 Z`} fill="#04100B" />
            <circle cx={x} cy={y - 4} r="3" fill="#E8D48A" opacity="0.5" />
          </g>
        );
      })}
      <g stroke="#E8D48A" strokeOpacity="0.5" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M180 560 q20 -26 40 0" />
        <path d="M380 540 q20 -26 40 0" />
        <path d="M1180 540 q20 -26 40 0" />
        <path d="M1400 560 q20 -26 40 0" />
      </g>
    </>
  );
}

function Confetti({ ids }: SceneParts) {
  const bits = Array.from({ length: 26 }, (_, index) => index);
  const colors = ["#C9A227", "#E8D48A", "#F3EEE3", "#17654E"];
  return (
    <>
      <rect width="1600" height="720" fill="#0A1410" />
      <ellipse cx="800" cy="300" rx="700" ry="320" fill={`url(#${ids("glow")})`} />
      <path d="M700 0 H900 V720 H700 Z" fill={`url(#${ids("floorGleam")})`} opacity="0.18" />
      {bits.map((index) => {
        const x = (index * 137) % 1560 + 20;
        const y = (index * 97) % 460 + 40;
        const rotate = (index * 47) % 180;
        const color = colors[index % colors.length];
        return (
          <rect
            key={`bit-${index}`}
            x={x}
            y={y}
            width={index % 3 === 0 ? 10 : 7}
            height={index % 3 === 0 ? 18 : 12}
            rx="2"
            fill={color}
            opacity={0.5 + (index % 4) * 0.12}
            transform={`rotate(${rotate} ${x + 5} ${y + 6})`}
          />
        );
      })}
      <Figure x={716} ids={ids} scale={1.02} />
    </>
  );
}

function Crown({ ids }: SceneParts) {
  return (
    <>
      <rect width="1600" height="720" fill="#071009" />
      <ellipse cx="800" cy="360" rx="620" ry="420" fill={`url(#${ids("glow")})`} />
      <g transform="translate(800 330)">
        <g transform="translate(-170 -110) scale(2.4)" fill={`url(#${ids("goldFabric")})`}>
          <path d="M22 64h56l-6-30-14 14L50 26 42 48 28 34z" />
          <rect x="26" y="70" width="48" height="8" rx="3" />
        </g>
        <circle cx="0" cy="-140" r="4" fill="#FFF6D8" opacity="0.9" />
        <circle cx="-190" cy="-60" r="3" fill="#E8D48A" opacity="0.7" />
        <circle cx="190" cy="-60" r="3" fill="#E8D48A" opacity="0.7" />
      </g>
      <path d="M200 700 Q800 620 1400 700" stroke="#C9A227" strokeOpacity="0.35" fill="none" strokeWidth="3" />
      <g fill="#E8D48A" opacity="0.4">
        <circle cx="300" cy="200" r="2" />
        <circle cx="1300" cy="240" r="2.5" />
        <circle cx="500" cy="520" r="2" />
        <circle cx="1120" cy="480" r="2" />
      </g>
    </>
  );
}

const SCENES: Record<StageSceneId, (props: SceneParts) => ReactNode> = {
  "curtain-call": CurtainCall,
  runway: Runway,
  spotlight: Spotlight,
  crowd: Crowd,
  confetti: Confetti,
  crown: Crown,
};

/**
 * An original vector illustration of one stage moment. These stand in for real
 * pageant footage so the prototype never ships real faces or unlicensed video.
 */
export function StageScene({
  scene,
  tone,
  reduceMotion,
  idPrefix = "stage",
  className,
}: SceneProps & { scene: StageSceneId; idPrefix?: string; className?: string }) {
  const Scene = SCENES[scene];
  const ids: Ids = (name) => `${idPrefix}-${name}`;
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={preserve}
      aria-hidden="true"
      focusable="false"
      className={cn("h-full w-full", className)}
      data-tone={tone}
      data-motion={reduceMotion ? "reduced" : "ambient"}
    >
      <Defs ids={ids} />
      {Scene({ ids })}
    </svg>
  );
}
