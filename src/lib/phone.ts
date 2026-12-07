import { sha256Hex } from "@/lib/hash";

/** Normalizes Nigerian mobile numbers to E.164, or returns null. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");

  let local: string | null = null;
  if (digits.startsWith("234") && digits.length === 13) local = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 11) local = digits.slice(1);
  else if (digits.length === 10) local = digits;

  if (!local || !/^[789]\d{9}$/.test(local)) return null;
  return `+234${local}`;
}

export function phoneLast4(phone: string): string {
  return phone.replace(/\D/g, "").slice(-4);
}

export function hashPhone(phone: string, salt: string): string {
  const normalized = normalizePhone(phone) ?? phone;
  return sha256Hex(`${salt}:${normalized}`);
}
