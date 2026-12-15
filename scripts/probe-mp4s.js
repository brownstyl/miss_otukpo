// Reads MP4 box headers to report duration, resolution, and bitrate.
// Pure Node: no ffmpeg, no external deps. Usage: node probe-mp4s.js <file...>
const fs = require("node:fs");

function findBox(buf, offset, end, type) {
  let pos = offset;
  while (pos + 8 <= end) {
    let size = buf.readUInt32BE(pos);
    const name = buf.toString("latin1", pos + 4, pos + 8);
    let header = 8;
    if (size === 1) {
      size = Number(buf.readBigUInt64BE(pos + 8));
      header = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < header) break;
    if (name === type) return { start: pos + header, end: pos + size };
    pos += size;
  }
  return null;
}

function walk(buf, start, end, path, hits) {
  const container = new Set(["moov", "trak", "mdia", "minf", "stbl", "edts", "udta"]);
  let pos = start;
  while (pos + 8 <= end) {
    let size = buf.readUInt32BE(pos);
    const name = buf.toString("latin1", pos + 4, pos + 8);
    let header = 8;
    if (size === 1) {
      size = Number(buf.readBigUInt64BE(pos + 8));
      header = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < header || pos + size > end) break;
    const child = { start: pos + header, end: pos + size };
    hits.push({ path: [...path, name], ...child });
    if (container.has(name)) walk(buf, child.start, child.end, [...path, name], hits);
    pos += size;
  }
}

function probe(file) {
  const stat = fs.statSync(file);
  const fd = fs.openSync(file, "r");
  // moov can sit anywhere; scan top-level boxes without loading the whole file.
  const topBoxes = [];
  let pos = 0;
  const buf = Buffer.alloc(16);
  while (pos < stat.size) {
    fs.readSync(fd, buf, 0, 16, pos);
    let size = buf.readUInt32BE(0);
    const name = buf.toString("latin1", 4, 8);
    let header = 8;
    if (size === 1) {
      size = Number(buf.readBigUInt64BE(8));
      header = 16;
    } else if (size === 0) {
      size = stat.size - pos;
    }
    if (size < header) break;
    topBoxes.push({ name, start: pos + header, size: size - header });
    pos += size;
  }
  const moov = topBoxes.find((b) => b.name === "moov");
  if (!moov) return { file, error: "no moov box" };
  const moovBuf = Buffer.alloc(moov.size);
  fs.readSync(fd, moovBuf, 0, moov.size, moov.start);
  fs.closeSync(fd);

  const hits = [];
  walk(moovBuf, 0, moovBuf.length, ["moov"], hits);

  const mvhd = hits.find((h) => h.path[h.path.length - 1] === "mvhd");
  let durationSeconds = null;
  if (mvhd) {
    const version = moovBuf.readUInt8(mvhd.start);
    if (version === 1) {
      const timescale = moovBuf.readUInt32BE(mvhd.start + 20);
      const duration = Number(moovBuf.readBigUInt64BE(mvhd.start + 24));
      durationSeconds = timescale ? duration / timescale : null;
    } else {
      const timescale = moovBuf.readUInt32BE(mvhd.start + 12);
      const duration = moovBuf.readUInt32BE(mvhd.start + 16);
      durationSeconds = timescale ? duration / timescale : null;
    }
  }

  const tkhd = hits.find((h) => h.path[h.path.length - 1] === "tkhd");
  let width = null;
  let height = null;
  if (tkhd) {
    const version = moovBuf.readUInt8(tkhd.start);
    const base = version === 1 ? tkhd.start + 84 : tkhd.start + 76;
    width = moovBuf.readUInt32BE(base) / 65536;
    height = moovBuf.readUInt32BE(base + 4) / 65536;
  }

  const bitrateMbps =
    durationSeconds && durationSeconds > 0
      ? (stat.size * 8) / durationSeconds / 1_000_000
      : null;

  return {
    file,
    sizeMB: +(stat.size / 1024 / 1024).toFixed(2),
    durationSeconds: durationSeconds ? +durationSeconds.toFixed(2) : null,
    width: width ? Math.round(width) : null,
    height: height ? Math.round(height) : null,
    bitrateMbps: bitrateMbps ? +bitrateMbps.toFixed(2) : null,
  };
}

for (const f of process.argv.slice(2)) {
  try {
    console.log(JSON.stringify(probe(f)));
  } catch (error) {
    console.log(JSON.stringify({ file: f, error: error.message }));
  }
}
