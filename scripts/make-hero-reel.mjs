#!/usr/bin/env node
/**
 * Hero reel pipeline (Part C of the local change request). DEV TOOLING ONLY:
 * never imported by src/. Each approved clip is rendered as its own file:
 *
 *   public/media/reel/slide-01-desktop.mp4  slide-01-mobile.mp4
 *   public/media/reel/slide-02-desktop.mp4  ...
 *   public/media/reel/slide-01-poster.jpg
 *
 *   node scripts/make-hero-reel.mjs          # render all slides from media/hero.reel.json
 *
 * Source: --source <path>, HERO_SOURCE, or media/source/pageant-source.mp4.
 * Clip list: media/hero.reel.json (git-ignored), shaped like
 *   { "slideSeconds": 10, "slides": [ { "id": "slide-01", "startSeconds": 30 }, ... ] }
 * Outputs are source-aware (never upscaled) and carry no audio.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1] ?? fallback;
};

const SOURCE = arg("--source") ?? process.env.HERO_SOURCE ?? path.join("media", "source", "pageant-source.mp4");
const CLIPS = path.join("media", "hero.reel.json");
const WORK = path.join("media", "work", "reel");
const OUT = path.join("public", "media", "reel");
const SLIDE_SECONDS = 10;
const BUDGET = { desktopTotalMB: 12, mobileTotalMB: 6, slide1MobileKB: 600 };
const TARGETS = {
  desktop: { width: 1280, height: 720, crf: 25, maxrateKbps: 900 },
  mobile: { width: 854, height: 480, crf: 29, maxrateKbps: 380 },
};

function run(tool, args, label) {
  const res = spawnSync(tool, args, { encoding: "utf8" });
  if (res.status !== 0) {
    console.error(`${label ?? tool} failed:\n${(res.stderr ?? "").trim().split("\n").slice(-8).join("\n")}`);
    process.exit(1);
  }
  return res.stdout ?? "";
}

function requireTools() {
  const missing = ["ffmpeg", "ffprobe"].filter((t) => spawnSync(t, ["-version"]).status !== 0);
  if (!missing.length) return;
  console.error(`Missing on PATH: ${missing.join(", ")}`);
  console.error("Install on Windows: winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements");
  process.exit(1);
}

function readSlides() {
  if (!fs.existsSync(CLIPS)) {
    console.error(`Missing ${CLIPS}. Add the approved slide start times first (STOP gate).`);
    process.exit(1);
  }
  const parsed = JSON.parse(fs.readFileSync(CLIPS, "utf8"));
  const slides = Array.isArray(parsed.slides) ? parsed.slides : [];
  if (!slides.length) {
    console.error("hero.reel.json has no slides.");
    process.exit(1);
  }
  return slides;
}

function rendition(target, size) {
  const scale = Math.min(1, size.width / target.width, size.height / target.height);
  return {
    ...target,
    width: Math.max(2, Math.round((target.width * scale) / 2) * 2),
    height: Math.max(2, Math.round((target.height * scale) / 2) * 2),
  };
}

function main() {
  requireTools();
  const slides = readSlides();
  if (!fs.existsSync(SOURCE)) {
    console.error(`Source not found: ${SOURCE}`);
    process.exit(1);
  }
  const probe = JSON.parse(
    run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-show_entries", "stream=width,height", "-of", "json", SOURCE]),
  );
  const duration = Number(probe.format?.duration ?? 0);
  const stream = (probe.streams ?? [])[0] ?? {};
  const size = { width: Number(stream.width ?? 0), height: Number(stream.height ?? 0) };
  fs.mkdirSync(WORK, { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });

  const rows = [];
  slides.forEach((slide, index) => {
    const id = slide.id ?? `slide-${String(index + 1).padStart(2, "0")}`;
    const start = Number(slide.startSeconds ?? 0);
    const cut = Math.min(SLIDE_SECONDS, Math.max(0, duration - start));
    if (cut <= 0) {
      console.error(`${id}: start ${start}s is past the end of the source (${duration.toFixed(1)}s).`);
      process.exit(1);
    }
    const raw = path.join(WORK, `${id}-raw.mp4`);
    run("ffmpeg", ["-y", "-ss", String(start), "-t", String(cut), "-i", SOURCE, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", raw], `cut ${id}`);
    rows.push({ id, start, cut });

    for (const [name, target] of Object.entries(TARGETS)) {
      const r = rendition(target, size);
      const outPath = path.join(OUT, `${id}-${name}.mp4`);
      run("ffmpeg", [
        "-y", "-i", raw, "-an",
        "-vf", `scale=${r.width}:${r.height}:force_original_aspect_ratio=decrease,pad=${r.width}:${r.height}:(ow-iw)/2:(oh-ih)/2`,
        "-c:v", "libx264", "-preset", "slow", "-crf", String(r.crf),
        "-maxrate", `${r.maxrateKbps}k`, "-bufsize", `${r.maxrateKbps * 2}k`,
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", outPath,
      ], `encode ${id} ${name}`);
      rows[rows.length - 1][name] = { path: outPath, bytes: fs.statSync(outPath).size, size: `${r.width}x${r.height}` };
    }
    if (index === 0) {
      run("ffmpeg", ["-y", "-ss", String(Math.min(2, cut / 2)), "-i", path.join(OUT, `${id}-desktop.mp4`), "-frames:v", "1", "-q:v", "3", path.join(OUT, "slide-01-poster.jpg")], "poster");
    }
  });

  const mb = (bytes) => bytes / 1024 / 1024;
  const desktopTotal = rows.reduce((sum, r) => sum + r.desktop.bytes, 0);
  const mobileTotal = rows.reduce((sum, r) => sum + r.mobile.bytes, 0);
  const slide1MobileKB = rows[0].mobile.bytes / 1024;

  console.log("\n| slide | start | desktop | mobile |");
  console.log("|---|---|---|---|");
  for (const r of rows) {
    console.log(`| ${r.id} | ${r.start}s | ${mb(r.desktop.bytes).toFixed(2)} MB ${r.desktop.size} | ${mb(r.mobile.bytes).toFixed(2)} MB ${r.mobile.size} |`);
  }
  console.log(`\ndesktop total  ${mb(desktopTotal).toFixed(2)} MB  ${mb(desktopTotal) <= BUDGET.desktopTotalMB ? "PASS" : "FAIL"} (<= ${BUDGET.desktopTotalMB} MB)`);
  console.log(`mobile total   ${mb(mobileTotal).toFixed(2)} MB  ${mb(mobileTotal) <= BUDGET.mobileTotalMB ? "PASS" : "FAIL"} (<= ${BUDGET.mobileTotalMB} MB)`);
  console.log(`slide 1 mobile ${slide1MobileKB.toFixed(0)} KB  ${slide1MobileKB <= BUDGET.slide1MobileKB ? "PASS" : "FAIL"} (<= ${BUDGET.slide1MobileKB} KB)`);
  if (mb(desktopTotal) > BUDGET.desktopTotalMB || mb(mobileTotal) > BUDGET.mobileTotalMB || slide1MobileKB > BUDGET.slide1MobileKB) {
    console.log("\nA budget was missed. Report the real sizes and recommend a shorter total length; do not ship silently.");
    process.exitCode = 1;
  }
}

main();
