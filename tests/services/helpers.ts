import { ensureSeeded } from "@/services/seedService";
import { readJson, resetStorage, storageKeys, writeJson } from "@/services/storage";
import type { Edition, Refund, Registration } from "@/types/models";

export function freshSeed(): void {
  resetStorage();
  ensureSeeded();
}

export function currentEdition(): Edition {
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.isCurrent);
  if (!edition) throw new Error("No current edition in the seed.");
  return edition;
}

export function setEdition(overrides: Partial<Edition>): Edition {
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const current = editions.find((item) => item.isCurrent);
  if (!current) throw new Error("No current edition in the seed.");
  const updated: Edition = { ...current, ...overrides, updatedAt: new Date().toISOString() };
  writeJson(
    storageKeys.editions,
    editions.map((item) => (item.id === current.id ? updated : item)),
  );
  return updated;
}

export function readRegistrations(): Registration[] {
  return readJson<Registration[]>(storageKeys.registrations, []);
}

export function writeRegistrations(registrations: Registration[]): void {
  writeJson(storageKeys.registrations, registrations);
}

export function readRefunds(): Refund[] {
  return readJson<Refund[]>(storageKeys.refunds, []);
}

export function minutesFromNow(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString();
}

export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}
