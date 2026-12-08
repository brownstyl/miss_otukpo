import { createSeed } from "@/lib/seededRng";
import { SAMPLE_SEED } from "@/mocks/seedUtils";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export interface DemoSettings {
  fixedSeed: boolean;
}

export const FIXED_DEMO_SEED = SAMPLE_SEED;
export const DEFAULT_DEMO_SETTINGS: DemoSettings = { fixedSeed: true };

export function getDemoSettings(): DemoSettings {
  const saved = readJson<Partial<DemoSettings>>(storageKeys.demo, {});
  return { ...DEFAULT_DEMO_SETTINGS, ...saved };
}

export function saveDemoSettings(input: Partial<DemoSettings>): DemoSettings {
  const next = { ...getDemoSettings(), ...input };
  writeJson(storageKeys.demo, next);
  return next;
}

/** Uses the reproducible demo seed unless the organiser turns the toggle off. */
export function nextDrawSeed(): number {
  return getDemoSettings().fixedSeed ? FIXED_DEMO_SEED : createSeed();
}
