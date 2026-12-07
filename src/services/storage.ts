const PREFIX = "miss-otukpo:v1";

export const storageKeys = {
  meta: `${PREFIX}:meta`,
  users: `${PREFIX}:users`,
  profiles: `${PREFIX}:profiles`,
  editions: `${PREFIX}:editions`,
  registrations: `${PREFIX}:registrations`,
  payments: `${PREFIX}:payments`,
  refunds: `${PREFIX}:refunds`,
  verifications: `${PREFIX}:verifications`,
  votes: `${PREFIX}:votes`,
  winners: `${PREFIX}:winners`,
  news: `${PREFIX}:news`,
  founder: `${PREFIX}:founder`,
  audit: `${PREFIX}:audit`,
  drawSeeds: `${PREFIX}:drawSeeds`,
  session: `${PREFIX}:session`,
  demo: `${PREFIX}:demo`,
} as const;

const memory = new Map<string, string>();

function getStore(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = getStore()?.getItem(key) ?? memory.get(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T): void {
  const raw = JSON.stringify(value);
  memory.set(key, raw);
  try {
    getStore()?.setItem(key, raw);
  } catch {
    /* private mode: memory fallback keeps the demo usable */
  }
}

export function removeJson(key: string): void {
  memory.delete(key);
  try {
    getStore()?.removeItem(key);
  } catch {
    /* ignored */
  }
}

export function resetStorage(): void {
  Object.values(storageKeys).forEach(removeJson);
  memory.clear();
}

export interface StorageMeta {
  schemaVersion: number;
  seededAt: string;
  salt: string;
}

export function readMeta(): StorageMeta | null {
  return readJson<StorageMeta | null>(storageKeys.meta, null);
}

export function writeMeta(meta: StorageMeta): void {
  writeJson(storageKeys.meta, meta);
}
