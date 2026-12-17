#!/usr/bin/env node
/**
 * Hero background video pipeline. Developer tooling only: never imported by src/.
 *
 *   node scripts/make-hero-video.mjs probe       # metadata via ffprobe
 *   node scripts/make-hero-video.mjs candidates  # 12 proposed starts + contact sheet (STOP gate)
 *   node scripts/make-hero-video.mjs render      # cut, crossfade, loop, encode, size table
 *
 * Source: --source <path>, HERO_SOURCE, or media/source/input.mp4.
 * Clip list for render: media/hero.clips.json (git-ignored; see the example).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CLIP_SECONDS = 10;
const CLIP_COUNT = 12;
const CROSSFADE = 0.5;
const GRID = { cols: 5, rows: 6 };

const DEFAULT_SOURCE = path.join("media", "source", "input.mp4");
const CLIPS_JSON = path.join("media", "hero.clips.json");
const WORK = path.join("media", "work");
const OUT = path.join("public", "media");

const TARGETS = {
  // Preferred targets. Each is clamped to the source height so a rendition is
  // never upscaled: upscaling invents no detail and wastes the size budget.
  desktop: { width: 1280, height: 720, budgetMB: 12, crf: 24, maxrateKbps: 1200 },
  mobile: { width: 854, height: 480, budgetMB: 6, crf: 27, maxrateKbps: 700 },
};

function renditionFor(target, source) {
  const scale = Math.min(1, source.height / target.height, source.width / target.width);
  const width = Math.max(2, Math.round((target.width * scale) / 2) * 2);
  const height = Math.max(2, Math.round((target.height * scale) / 2) * 2);
  return {
    ...target,
    width,
    height,
    upscaled: scale >= 1 && (width < target.width || height < target.height),
  };
}

function argValue(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

const SOURCE = argValue("--source") ?? process.env.HERO_SOURCE ?? DEFAULT_SOURCE;

/** Filled by probe() so rendition sizing can clamp to the real source. */
let SOURCE_INFO = { width: 0, height: 0 };

function toolAvailable(tool) {
  const probe = spawnSync(tool, ["-version"], { encoding: "utf8" });
  return probe.status === 0;
}

function requireTools() {
  const missing = ["ffmpeg", "ffprobe"].filter((tool) => !toolAvailable(tool));
  if (missing.length === 0) return;
  console.error(`Missing on PATH: ${missing.join(", ")}`);
  console.error("Install on Windows, then reopen the terminal:");
  console.error("  winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements");
  process.exit(1);
}

function run(tool, args, label) {
  const result = spawnSync(tool, args, { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(`\n${label ?? tool} failed:`);
    console.error((result.stderr ?? "").trim().split("\n").slice(-8).join("\n"));
    process.exit(1);
  }
  return result.stdout ?? "";
}

function hhmmss(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}-${mm}-${ss}`;
}

function probe() {
  requireTools();
  const raw = run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration,size,bit_rate",
    "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate",
    "-of", "json",
    SOURCE,
  ]);
  const data = JSON.parse(raw);
  const video = (data.streams ?? []).find((s) => s.codec_type === "video");
  const audio = (data.streams ?? []).some((s) => s.codec_type === "audio");
  if (!video) {
    console.error("No video stream found.");
    process.exit(1);
  }
  const info = {
    duration: Number(data.format?.duration ?? 0),
    sizeBytes: Number(data.format?.size ?? 0),
    codec: video.codec_name,
    width: video.width,
    height: video.height,
    fps: video.r_frame_rate,
    hasAudio: audio,
  };
  SOURCE_INFO = { width: info.width, height: info.height };
  return info;
}

function printProbe(info) {
  console.log(`source            ${SOURCE}`);
  console.log(`duration          ${info.duration.toFixed(2)} s  (${hhmmss(info.duration)})`);
  console.log(`resolution        ${info.width}x${info.height}`);
  console.log(`frame rate        ${info.fps}`);
  console.log(`video codec       ${info.codec}`);
  console.log(`audio             ${info.hasAudio ? "present (removed in outputs)" : "none"}`);
  console.log(`size              ${(info.sizeBytes / 1024 / 1024).toFixed(1)} MB`);
}

function candidateStarts(duration) {
  const margin = Math.min(30, duration * 0.05);
  const usable = duration - margin * 2 - CLIP_SECONDS;
  return Array.from({ length: CLIP_COUNT }, (_, index) => {
    const ratio = CLIP_COUNT === 1 ? 0 : index / (CLIP_COUNT - 1);
    return Math.round((margin + usable * ratio) * 100) / 100;
  });
}

function candidates() {
  requireTools();
  const info = probe();
  printProbe(info);

  const starts = candidateStarts(info.duration);
  fs.mkdirSync(WORK, { recursive: true });
  const sheet = path.join(WORK, "contact-sheet.jpg");
  const tiles = GRID.cols * GRID.rows;
  const fps = Math.max(0.001, tiles / info.duration);

  run("ffmpeg", [
    "-y", "-i", SOURCE,
    "-vf", `fps=${fps.toFixed(6)},scale=320:-2,tile=${GRID.cols}x${GRID.rows}`,
    "-frames:v", "1", "-q:v", "4", sheet,
  ], "contact sheet");

  console.log(`\ncontact sheet     ${sheet}  (${GRID.cols}x${GRID.rows} tiles, row-major, evenly spaced)`);
  console.log("\nproposed clips (evenly spaced across the runtime):");
  console.log("  #   start (HH-MM-SS)   seconds");
  starts.forEach((start, index) => {
    console.log(`  ${String(index + 1).padStart(2, "0")}  ${hhmmss(start)}        ${start.toFixed(2)}`);
  });

  const chain = CLIP_COUNT * CLIP_SECONDS - (CLIP_COUNT - 1) * CROSSFADE;
  console.log(`\nprojected duration: ${chain.toFixed(1)} s after crossfades, ${(chain - CROSSFADE).toFixed(1)} s after the loop blend.`);
  console.log("\nrendition sizes (never larger than the source):");
  for (const [name, target] of Object.entries(TARGETS)) {
    const chosen = renditionFor(target, info);
    const note = chosen.width !== target.width || chosen.height !== target.height ? " (clamped to source)" : "";
    const kbps = (chosen.budgetMB * 1024 * 1024 * 8) / (chain - CROSSFADE) / 1000;
    console.log(
      `  ${name.padEnd(8)} requested ${target.width}x${target.height} -> ${chosen.width}x${chosen.height}${note}, ${chosen.budgetMB} MB budget (about ${Math.round(kbps)} kbps).`,
    );
  }
  console.log("\nSTOP: approve these starts or supply replacements in media/hero.clips.json.");
}

function readClips() {
  if (!fs.existsSync(CLIPS_JSON)) {
    console.error(`Missing ${CLIPS_JSON}. Copy media/hero.clips.example.json and edit the startSeconds values.`);
    process.exit(1);
  }
  const parsed = JSON.parse(fs.readFileSync(CLIPS_JSON, "utf8"));
  const clips = Array.isArray(parsed.clips) ? parsed.clips : [];
  if (clips.length === 0) {
    console.error("hero.clips.json has no clips.");
    process.exit(1);
  }
  return clips;
}

function cutClips(clips) {
  const dir = path.join(WORK, "clips");
  fs.mkdirSync(dir, { recursive: true });
  const files = [];
  clips.forEach((clip, index) => {
    const start = Number(clip.startSeconds ?? 0);
    const name = `${clip.id ?? `clip-${String(index + 1).padStart(2, "0")}`}_t${hhmmss(start)}.mp4`;
    const target = path.join(dir, name);
    // Re-encode every cut: stream copy only cuts on keyframes and yields inaccurate lengths.
    run("ffmpeg", [
      "-y", "-ss", String(start), "-t", String(CLIP_SECONDS), "-i", SOURCE,
      "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart", target,
    ], `cut ${name}`);
    files.push(target);

    // Flag camera cuts inside the window: a hard cut reads as a glitch when the
    // clip is looped behind text. >0.35 catches cuts; slow movement stays low.
    const scene = run("ffmpeg", [
      "-ss", String(start), "-t", String(CLIP_SECONDS), "-i", SOURCE,
      "-vf", "select='gt(scene,0.35)',metadata=print", "-an", "-f", "null", "-",
    ], `scene check ${name}`);
    const cuts = (scene.match(/scene_score/g) ?? []).length;
    if (cuts > 0) {
      console.log(`cut ${name}  WARNING: ${cuts} camera cut(s) inside this window`);
    } else {
      console.log(`cut ${name}`);
    }
  });
  return files;
}

function buildChain(files) {
  const master = path.join(WORK, "chain.mp4");
  const args = ["-y"];
  for (const file of files) args.push("-i", file);
  const parts = [];
  let previous = "[0:v]";
  files.slice(1).forEach((_, index) => {
    const offset = (index + 1) * (CLIP_SECONDS - CROSSFADE);
    const out = `[v${index + 1}]`;
    parts.push(`${previous}[${index + 1}:v]xfade=transition=fade:duration=${CROSSFADE}:offset=${offset.toFixed(2)}${out}`);
    previous = out;
  });
  args.push("-filter_complex", parts.join(";"), "-map", previous, "-an",
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", master);
  run("ffmpeg", args, "crossfade chain");
  return master;
}

function blendLoop(master, chainDuration) {
  const looped = path.join(WORK, "looped.mp4");
  const trim = CROSSFADE;
  const offset = (chainDuration - trim - CROSSFADE).toFixed(2);
  const filter = [
    `[0:v]split[main][head]`,
    `[main]trim=start=${trim},setpts=PTS-STARTPTS[m]`,
    `[head]trim=start=0:end=${trim},setpts=PTS-STARTPTS[h]`,
    `[m][h]xfade=transition=fade:duration=${CROSSFADE}:offset=${offset}[out]`,
  ].join(";");
  run("ffmpeg", ["-y", "-i", master, "-filter_complex", filter, "-map", "[out]", "-an",
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", looped],
    "loop blend");
  return looped;
}

function encodeRendition(looped, name, target, duration) {
  const rendition = renditionFor(target, SOURCE_INFO);
  const outPath = path.join(OUT, `${name}.mp4`);
  fs.mkdirSync(OUT, { recursive: true });
  const maxrate = `${rendition.maxrateKbps}k`;
  run("ffmpeg", [
    "-y", "-i", looped,
    "-vf", `scale=${rendition.width}:${rendition.height}:force_original_aspect_ratio=decrease,pad=${rendition.width}:${rendition.height}:(ow-iw)/2:(oh-ih)/2`,
    "-an", "-c:v", "libx264", "-preset", "slow",
    "-crf", String(rendition.crf), "-maxrate", maxrate, "-bufsize", `${rendition.maxrateKbps * 2}k`,
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", outPath,
  ], `encode ${name}`);
  const bytes = fs.statSync(outPath).size;
  return {
    file: path.relative(process.cwd(), outPath),
    mb: bytes / 1024 / 1024,
    kbps: (bytes * 8) / duration / 1000,
    pass: bytes / 1024 / 1024 <= rendition.budgetMB,
    budget: rendition.budgetMB,
    requested: `${target.width}x${target.height}`,
    chosen: `${rendition.width}x${rendition.height}`,
    clamped: rendition.width !== target.width || rendition.height !== target.height,
  };
}

function render() {
  requireTools();
  const clips = readClips();
  const files = cutClips(clips);

  const chainDuration = files.length * CLIP_SECONDS - (files.length - 1) * CROSSFADE;
  const master = buildChain(files);
  const looped = blendLoop(master, chainDuration);
  const finalDuration = chainDuration - CROSSFADE;

  const poster = path.join(OUT, "hero-poster.jpg");
  run("ffmpeg", ["-y", "-ss", String(Math.min(3, finalDuration / 2)), "-i", looped,
    "-frames:v", "1", "-q:v", "3", poster], "poster");

  const rows = Object.entries(TARGETS).map(([name, target]) =>
    encodeRendition(looped, `hero-${name}`, target, finalDuration),
  );
  const posterMB = fs.statSync(poster).size / 1024 / 1024;

  console.log(`\ntotal duration    ${finalDuration.toFixed(1)} s (${files.length} clips, ${CROSSFADE}s crossfades, loop blended)`);
  console.log("\n| file | requested | chosen | size | budget | pass |");
  console.log("|---|---|---|---|---|---|");
  for (const row of rows) {
    const note = row.clamped ? " (clamped to source)" : "";
    console.log(
      `| ${row.file} | ${row.requested} | ${row.chosen}${note} | ${row.mb.toFixed(2)} MB | ≤ ${row.budget} MB | ${row.pass ? "PASS" : "FAIL"} |`,
    );
  }
  console.log(`| ${path.relative(process.cwd(), poster)} | poster | ${posterMB.toFixed(2)} MB | — | — |`);

  if (rows.some((row) => !row.pass)) {
    console.log("\nA budget was missed. Do not ship it silently: shorten the total length (fewer clips) or raise the budget.");
    process.exitCode = 1;
  }
  console.log("\nIntermediates are in media/work/. Outputs are in public/media/.");
}

const command = process.argv[2] ?? "probe";
if (command === "probe") {
  requireTools();
  printProbe(probe());
} else if (command === "candidates") {
  candidates();
} else if (command === "render") {
  render();
} else {
  console.error(`Unknown command "${command}". Use probe, candidates, or render.`);
  process.exit(1);
}
