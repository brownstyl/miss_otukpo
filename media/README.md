# Hero media pipeline

Developer tooling for the home hero background video. Nothing here ships with the app: the outputs are static files served from `public/media/`.

## Prerequisites

- Node.js 18+
- `ffmpeg` and `ffprobe` on `PATH` (developer machine only)

Install `ffmpeg` and `ffprobe` (on Windows: `winget install --id Gyan.FFmpeg -e`), then reopen the terminal so `PATH` refreshes. `ffprobe` reports the video's duration, resolution, frame rate, codecs, and whether it has audio.

## Source footage

The source video is **supplied by the project owner** and is **not included in this repository**. Place your own copy at:

```
media/source/pageant-source.mp4
```

`media/source/` is git-ignored. Never commit footage, and never commit a personal absolute path.

## Clip list

Timestamps are kept out of the repository because they only make sense for footage that is not in the repo.

```sh
cp media/hero.clips.example.json media/hero.clips.json
```

Edit the `startSeconds` values in `media/hero.clips.json` (also git-ignored), then run the pipeline.

## Running the pipeline

```sh
node scripts/make-hero-video.mjs
```

Override the input with an argument or environment variable:

```sh
node scripts/make-hero-video.mjs --source media/source/pageant-source.mp4
HERO_SOURCE=media/source/pageant-source.mp4 node scripts/make-hero-video.mjs
```

## Hero clip slideshow (Part C)

The hero now plays a ten-slide playlist rendered as separate files under `public/media/reel/` (`slide-01-desktop.mp4`, `slide-01-mobile.mp4`, …, `slide-01-poster.jpg`). The clip list lives in `media/hero.reel.json` (git-ignored); copy the example and fill in approved start times:

```sh
cp media/hero.reel.example.json media/hero.reel.json
node scripts/make-hero-reel.mjs
```

The script prints per-slide sizes plus the desktop total (≤ 12 MB), mobile total (≤ 6 MB), and slide 1 mobile (≤ 600 KB) budgets. Render only after the clip windows are approved.

## Outputs

Written to `public/media/` (git-ignored):

| File | Format | Budget |
|---|---|---|
| `hero-desktop.mp4` | H.264, 1280×720, `yuv420p`, `+faststart` | ≤ 12 MB |
| `hero-mobile.mp4` | H.264, 854×480 or smaller, same flags | ≤ 6 MB |
| `hero-poster.jpg` | One sharp representative frame | — |

Intermediates go to the git-ignored `media/work/clips/`. Nothing intermediate is written to `public/`.

If a budget cannot be met at acceptable quality, the pipeline reports the real size and recommends a shorter total length instead of silently exceeding the budget.

Renditions are **source-aware**: the pipeline never encodes larger than the source resolution, and the summary table reports both the requested and the chosen size.

## Absent media is fine

The site must run with every file in `public/media/` deleted. The hero falls back to the poster, then to the on-brand stage reel.
