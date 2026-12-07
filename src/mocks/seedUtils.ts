import { nowIso } from "@/lib/dates";

export const SAMPLE_SEED = 20270320;
export const SAMPLE_SALT = "sample-salt-v1";
export const SAMPLE_PASSWORD = "Demo1234!";
export const SEED_BASE = Date.now();
export const DAY = 86_400_000;
export const at = (offsetDays: number) => new Date(SEED_BASE + offsetDays * DAY).toISOString();
export const seededAt = () => nowIso();
