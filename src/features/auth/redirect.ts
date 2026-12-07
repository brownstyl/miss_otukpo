/** Only allows an internal, non-auth path as a post-login destination. */
export function safeNext(next: string | null, fallback: string): string {
  if (!next) return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  if (next.startsWith("/auth/")) return fallback;
  return next;
}
