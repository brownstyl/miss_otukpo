// Pure Node MP4 probe (no ffmpeg needed): prints duration/size for given files.
import fs from "node:fs";

function findBox(buf, start, end, type) {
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
    if (size < header) return null;
    if (name === type) return { start: pos + header, end: pos + size };
    pos += size;
  }
  return null;
}

function duration(file) {
  const fd = fs.openSync(file, "r");
  const stat = fs.statSync(file);
  let pos = 0;
  const head = Buffer.alloc(16);
  let moov = null;
  while (pos + 8 <= stat.size) {
    fs.readSync(fd, head, 0, 16, pos);
    let size = head.readUInt32BE(0);
    const name = head.toString("latin1", 4, 8);
    let header = 8;
    if (size === 1) {
      size = Number(head.readBigUInt64BE(8));
      header = 16;
    } else if (size === 0) {
      size = stat.size - pos;
    }
    if (name === "moov") {
      moov = { start: pos + header, size: size - header };
      break;
    }
    if (size < header) break;
    pos += size;
  }
  if (!moov) {
    fs.closeSync(fd);
    return null;
  }
  const buf = Buffer.alloc(moov.size);
  fs.readSync(fd, buf, 0, moov.size, moov.start);
  fs.closeSync(fd);
  const mvhd = findBox(buf, 0, buf.length, "mvhd");
  if (!mvhd) return null;
  const version = buf.readUInt8(mvhd.start);
  if (version === 1) {
    const timescale = buf.readUInt32BE(mvhd.start + 20);
    const dur = Number(buf.readBigUInt64BE(mvhd.start + 24));
    return dur / timescale;
  }
  const timescale = buf.readUInt32BE(mvhd.start + 12);
  const dur = buf.readUInt32BE(mvhd.start + 16);
  return dur / timescale;
}

for (const f of process.argv.slice(2)) {
  try {
    const secs = duration(f);
    const mb = (fs.statSync(f).size / 1024 / 1024).toFixed(1);
    const hh = String(Math.floor((secs ?? 0) / 3600)).padStart(2, "0");
    const mm = String(Math.floor(((secs ?? 0) % 3600) / 60)).padStart(2, "0");
    const ss = String(Math.floor((secs ?? 0) % 60)).padStart(2, "0");
    console.log(`${f}  ${secs ? secs.toFixed(1) + " s (" + hh + ":" + mm + ":" + ss + ")" : "?"}  ${mb} MB`);
  } catch (e) {
    console.log(`${f}  error: ${e.message}`);
  }
}
