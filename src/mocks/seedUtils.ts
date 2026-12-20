import { nowIso } from "@/lib/dates";

export const SAMPLE_SEED = 20270320;
export const SAMPLE_SALT = "sample-salt-v1";
export const SAMPLE_PASSWORD = "Demo1234!";
export const SEED_BASE = Date.now();
export const DAY = 86_400_000;

/**
 * The seed base is a module-level anchor, so a reset later in the same session
 * would keep stale dates. Call this when re-seeding so relative dates re-anchor
 * to today (Part C.5: "Voting closed" must not appear just because days passed).
 */
let seedAnchor = SEED_BASE;
export function reanchorSeedBase(base: number = Date.now()): void {
  seedAnchor = base;
}

export const at = (offsetDays: number) => new Date(seedAnchor + offsetDays * DAY).toISOString();
export const seededAt = () => nowIso();

/** A per-install salt; the prototype is not a production security boundary. */
export function createSalt(): string {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `salt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  );
}
