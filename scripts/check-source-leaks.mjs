// Proves the owner-supplied footage name and personal paths appear nowhere in
// the repository outside the git-ignored media/source/ folder.
//
// Deliberately contains no literal footage title: it derives the forbidden
// tokens at runtime from the source file in the user's Downloads folder and
// from the user's home path. Nothing sensitive is written to disk here.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const home = process.env.USERPROFILE ?? process.env.HOME ?? "";

function distinctiveTokens(name) {
  const words = name
    .replace(/\.mp4$/i, "")
    .split(/[^a-z0-9]+/i)
    .filter((word) => word.length >= 5)
    .map((word) => word.toLowerCase());
  return [...new Set(words)];
}

const downloads = path.join(home, "Downloads");
let tokens = [];
let rawTitle = null;
try {
  const big = fs
    .readdirSync(downloads)
    .filter((name) => name.toLowerCase().endsWith(".mp4"))
    .map((name) => ({ name, size: fs.statSync(path.join(downloads, name)).size }))
    .filter((entry) => entry.size > 180_000_000);
  if (big.length === 1 && big[0]) {
    rawTitle = big[0].name.replace(/\.mp4$/i, "");
    tokens = distinctiveTokens(big[0].name);
  }
} catch {
  /* no Downloads folder: fall back to the personal-path check only */
}

const personal = [];
if (home) {
  personal.push(home);
  const leaf = path.basename(home);
  if (leaf && leaf.length >= 5) personal.push(`${path.sep}${leaf}${path.sep}`);
}

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "coverage", ".vite"]);
const ALLOWED_PREFIX = path.join("media", "source") + path.sep;
const BINARY = /\.(mp4|mov|webm|jpg|jpeg|png|gif|webp|iso|exe|zip|woff2?|pdf)$/i;

const findings = [];

function scanText(text, rel) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    const lower = line.toLowerCase();
    for (const token of tokens) {
      if (lower.includes(token)) {
        findings.push({ rel, line: i + 1, kind: `footage token "${token}"` });
        break;
      }
    }
    if (rawTitle && lower.includes(rawTitle.toLowerCase())) {
      findings.push({ rel, line: i + 1, kind: "full footage title" });
    }
    for (const fragment of personal) {
      if (line.includes(fragment)) {
        findings.push({ rel, line: i + 1, kind: `personal path "${fragment}"` });
        break;
      }
    }
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      if ((rel + path.sep).startsWith(ALLOWED_PREFIX)) continue;
      walk(full);
      continue;
    }
    if (rel.startsWith(ALLOWED_PREFIX) || BINARY.test(entry.name)) continue;
    try {
      scanText(fs.readFileSync(full, "utf8"), rel);
    } catch {
      /* unreadable or binary: skip */
    }
  }
}

walk(root);

console.log(
  `Scanned the repository (excluding node_modules, dist, and media/source/) for ${tokens.length} footage token(s) and ${personal.length} personal-path fragment(s).`,
);

if (findings.length === 0) {
  console.log("PASS: nothing found outside media/source/.");
} else {
  console.log(`FAIL: ${findings.length} occurrence(s):`);
  for (const f of findings) {
    console.log(`  ${f.rel}:${f.line}  ${f.kind}`);
  }
  process.exitCode = 1;
}
