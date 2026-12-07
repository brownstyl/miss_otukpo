import type { Edition } from "@/types/models";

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

export interface EditionMilestone {
  key: "registration_open" | "registration_close" | "voting_open" | "voting_close" | "contest";
  label: string;
  at: string;
}

export function editionMilestones(edition: Edition): EditionMilestone[] {
  const milestones: EditionMilestone[] = [
    { key: "registration_open", label: "Registration opens", at: edition.registrationOpensAt },
    { key: "registration_close", label: "Registration closes", at: edition.registrationClosesAt },
    { key: "voting_open", label: "Voting opens", at: edition.votingOpensAt },
    { key: "voting_close", label: "Voting closes", at: edition.votingClosesAt },
    { key: "contest", label: "Contest night", at: edition.contestDate },
  ];
  return milestones.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

export function nextMilestone(edition: Edition, now = nowIso()): EditionMilestone | null {
  const nowMs = Date.parse(now);
  return editionMilestones(edition).find((milestone) => Date.parse(milestone.at) > nowMs) ?? null;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

export function countdownParts(target: string, now: Date = new Date()): CountdownParts {
  const targetMs = Date.parse(target);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const diff = Math.max(0, targetMs - now.getTime());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1_000),
    isPast: diff === 0,
  };
}

/** Formats an ISO timestamp for an `<input type="datetime-local">`. */
export function toDateTimeInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
