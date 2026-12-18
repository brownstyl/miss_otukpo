/**
 * Deterministic placeholder portrait for a sample contestant.
 * Uses the DiceBear "adventurer" style over HTTPS: no local files, no real
 * people, and identical across resets because the seed is the name.
 * The Avatar falls back to the initials gradient when the image cannot load
 * (offline or blocked), so the demo never shows a broken image.
 */
export function portraitFor(seed: string): string {
  const encoded = encodeURIComponent(seed.replace(/\s+/g, "-").toLowerCase());
  return `https://api.dicebear.com/9.x/notionists/svg?seed=${encoded}`;
}
