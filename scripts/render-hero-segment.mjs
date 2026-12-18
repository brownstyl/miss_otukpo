#!/usr/bin/env node
/**
 * Renders ONE hero segment starting at a chosen time in the source video.
 * Dev tooling only; never imported by src/.
 *
 *   node scripts/render-hero-segment.mjs --start 2:59 --seconds 10
 *
 * Writes public/media/hero-segment.mp4 (git-ignored) and hero-poster.jpg.
 * Sizes are clamped to the source so the clip is never upscaled.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1] ?? fallback;
};

function parseTime(value) {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
  const parts = s.split(":").map(Number);
  if (parts.some(Number.isNaN)) return null;
  return parts.reduce((acc, part) => acc * 60 + part, 0);
}

function hhmmss(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

function run(tool, args, label) {
  const res = spawnSync(tool, args, { encoding: "utf8" });
  if (res.status !== 0) {
    console.error(`${label ?? tool} failed:`);
    console.error((res.stderr ?? "").trim().split("\n").slice(-8).join("\n"));
    process.exit(1);
  }
  return res.stdout ?? "";
}

function requireTools() {
  const missing = ["ffmpeg", "ffprobe"].filter((t) => spawnSync(t, ["-version"]).status !== 0);
  if (missing.length) {
    console.error(`Missing on PATH: ${missing.join(", ")}`);
    console.error("Install: winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements");
    process.exit(1);
  }
}

const START = parseTime(arg("--start", "0:12"));
const SECONDS = Number(arg("--seconds", "12"));
const SOURCE = arg("--source", path.join("media", "source", "input.mp4"));
const OUT = arg("--out", path.join("public", "media", "hero-segment.mp4"));
const POSTER = arg("--poster", path.join("public", "media", "hero-poster.jpg"));
const WORK = path.join("media", "work");
const CROSSFADE = 0.5;
const TARGET = { width: 1280, height: 720, crf: 24, maxrateKbps: 1200, budgetMB: 12 };

if (START === null || Number.isNaN(START) || !Number.isFinite(SECONDS) || SECONDS <= 0) {
  console.error("Usage: --start <mm:ss | seconds> [--seconds 10]");
  process.exit(1);
}
if (!fs.existsSync(SOURCE)) {
  console.error(`Source not found: ${SOURCE}`);
  process.exit(1);
}

requireTools();

const probe = JSON.parse(
  run("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-show_entries", "stream=codec_type,width,height",
    "-of", "json",
    SOURCE,
  ], "ffprobe"),
);
const duration = Number(probe.format?.duration ?? 0);
const video = (probe.streams ?? []).find((s) => s.codec_type === "video");
if (!video) {
  console.error("No video stream in source.");
  process.exit(1);
}
if (START >= duration) {
  console.error(`Start ${hhmmss(START)} is past the end of the source (${hhmmss(duration)}).`);
  process.exit(1);
}
const clipped = Math.min(SECONDS, duration - START);
if (clipped < SECONDS) {
  console.log(`Note: only ${clipped.toFixed(1)} s remain after ${hhmmss(START)}; clamping --seconds.`);
}

// Source-aware size: never larger than the source.
const scale = Math.min(1, video.height / TARGET.height, video.width / TARGET.width);
const width = Math.max(2, Math.round((TARGET.width * scale) / 2) * 2);
const height = Math.max(2, Math.round((TARGET.height * scale) / 2) * 2);

fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const raw = path.join(WORK, "segment-raw.mp4");
run("ffmpeg", [
  "-y", "-ss", String(START), "-t", String(clipped), "-i", SOURCE,
  "-an",
  "-vf", `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`,
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
  raw,
], "cut segment");

// Loop blend: the last 0.5 s fades into the first 0.5 s so the <video loop> seam is invisible.
const finalSeconds = clipped - CROSSFADE;
const filter = [
  "[0:v]split[main][head]",
  `[main]trim=start=${CROSSFADE},setpts=PTS-STARTPTS[m]`,
  `[head]trim=start=0:end=${CROSSFADE},setpts=PTS-STARTPTS[h]`,
  `[m][h]xfade=transition=fade:duration=${CROSSFADE}:offset=${(finalSeconds - CROSSFADE).toFixed(2)}[out]`,
].join(";");
run("ffmpeg", [
  "-y", "-i", raw,
  "-filter_complex", filter, "-map", "[out]", "-an",
  "-c:v", "libx264", "-preset", "slow",
  "-crf", String(TARGET.crf),
  "-maxrate", `${TARGET.maxrateKbps}k`, "-bufsize", `${TARGET.maxrateKbps * 2}k`,
  "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT,
], "encode segment");

run("ffmpeg", [
  "-y", "-ss", String(Math.min(2, finalSeconds / 2)), "-i", OUT,
  "-frames:v", "1", "-q:v", "3", POSTER,
], "poster");

const mb = fs.statSync(OUT).size / 1024 / 1024;
console.log(`source            ${SOURCE}`);
console.log(`source duration   ${hhmmss(duration)}`);
console.log(`starts at         ${hhmmss(START)} (${START} s)`);
console.log(`clip length       ${finalSeconds.toFixed(1)} s after ${CROSSFADE}s loop blend`);
console.log(`resolution        ${width}x${height}${width < TARGET.width ? " (clamped to source)" : ""}`);
console.log(`output            ${OUT}  ${mb.toFixed(2)} MB  ${mb <= TARGET.budgetMB ? "PASS" : "FAIL"} vs ${TARGET.budgetMB} MB budget`);
console.log(`poster            ${POSTER}`);
