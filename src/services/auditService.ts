import { createId } from "@/lib/ids";
import { nowIso } from "@/lib/dates";
import type { AuditAction, AuditLogEntry } from "@/types/audit";
import type { EditionId } from "@/types/models";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export interface AuditInput {
  actorId: string | null;
  actorRole: AuditLogEntry["actorRole"];
  action: AuditAction;
  editionId?: EditionId | null;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export async function appendAudit(input: AuditInput): Promise<AuditLogEntry> {
  const entries = readJson<AuditLogEntry[]>(storageKeys.audit, []);
  const entry: AuditLogEntry = {
    id: createId("aud"),
    at: nowIso(),
    actorId: input.actorId,
    actorRole: input.actorRole,
    action: input.action,
    editionId: input.editionId ?? null,
    entityType: input.entityType,
    entityId: input.entityId,
    summary: input.summary,
    metadata: input.metadata ?? {},
  };
  writeJson(storageKeys.audit, [...entries, entry]);
  return entry;
}

export async function listAudit(): Promise<AuditLogEntry[]> {
  return readJson<AuditLogEntry[]>(storageKeys.audit, []).slice().reverse();
}

export async function countOverrides(editionId: EditionId): Promise<number> {
  return readJson<AuditLogEntry[]>(storageKeys.audit, []).filter(
    (entry) => entry.editionId === editionId && entry.action === "draw.override",
  ).length;
}
