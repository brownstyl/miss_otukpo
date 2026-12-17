// One-shot codemod: rewrite legacy colour utility classes to semantic names.
// Dry-run by default; pass --write to apply. Deterministic and idempotent.
//
//   node scripts/migrate-colour-classes.mjs           # report only
//   node scripts/migrate-colour-classes.mjs --write   # apply
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "src");
const WRITE = process.argv.includes("--write");

// Ordered: longer/more specific patterns first so they win.
const RULES = [
  ["bg-ivory-50", "bg-surface"],
  ["bg-ivory-100", "bg-surface-sunken"],
  ["bg-white", "bg-surface-raised"],
  ["hover:bg-ivory-100", "hover:bg-surface-sunken"],

  ["text-ink-900", "text-content"],
  ["text-ink-600", "text-content-muted"],
  ["text-ink-400", "text-content-subtle"],
  ["hover:text-ink-900", "hover:text-content"],

  ["border-line", "border-border"],
  ["border-t-line", "border-t-border"],
  ["border-b-line", "border-b-border"],
  ["divide-line", "divide-border"],
  ["bg-line", "bg-border"],
  ["ring-offset-ivory-50", "ring-offset-surface"],

  ["text-danger-ink", "text-status-danger-text"],
  ["text-success-ink", "text-status-success-text"],
  ["text-warning-ink", "text-status-warning-text"],
  ["text-danger", "text-status-danger-text"],
  ["text-success", "text-status-success-text"],
  ["text-warning", "text-status-warning-text"],
  ["bg-danger", "bg-status-danger"],
  ["bg-success", "bg-status-success"],
  ["bg-warning", "bg-status-warning"],
  ["border-danger", "border-status-danger"],
  ["border-success", "border-status-success"],
  ["border-warning", "border-status-warning"],
  ["hover:bg-danger", "hover:bg-status-danger"],

  ["ring-gold-600", "ring-focus-ring"],
  ["ring-offset-gold", "ring-offset-focus-ring"],
];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(tsx?|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

let changedFiles = 0;
let totalReplacements = 0;
const perRule = new Map();

for (const file of walk(ROOT)) {
  const original = fs.readFileSync(file, "utf8");
  let next = original;
  for (const [from, to] of RULES) {
    // Word-boundary-ish: avoid matching inside longer class names like bg-white-... none exist.
    const pattern = new RegExp(`(?<![\\w-])${from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "g");
    const matches = next.match(pattern);
    if (!matches) continue;
    perRule.set(from, (perRule.get(from) ?? 0) + matches.length);
    totalReplacements += matches.length;
    next = next.replace(pattern, to);
  }
  if (next !== original) {
    changedFiles += 1;
    if (WRITE) fs.writeFileSync(file, next);
  }
}

console.log(`${WRITE ? "Applied" : "Would apply"}: ${totalReplacements} replacements in ${changedFiles} files.`);
for (const [rule, count] of [...perRule.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(count).padStart(4)}  ${rule}`);
}
if (!WRITE) console.log("\nDry run. Re-run with --write to apply.");
