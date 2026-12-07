export function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

export function isWithinWindow(nowIsoValue: string, opensAt: string, closesAt: string): boolean {
  const now = Date.parse(nowIsoValue);
  return now >= Date.parse(opensAt) && now < Date.parse(closesAt);
}

export function addDays(value: string, days: number): string {
  const date = new Date(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString();
}

export function addMinutes(value: string, minutes: number): string {
  return new Date(Date.parse(value) + minutes * 60_000).toISOString();
}

export function daysBetween(from: string, to: string): number {
  return Math.ceil((Date.parse(to) - Date.parse(from)) / 86_400_000);
}
