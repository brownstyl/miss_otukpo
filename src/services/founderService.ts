import { nowIso } from "@/lib/dates";
import type { FounderProfile } from "@/types/models";
import type { FounderInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export async function getFounder(): Promise<FounderProfile> {
  ensureSeeded();
  await delay();
  return readJson<FounderProfile>(storageKeys.founder, {
    id: "founder",
    name: "[Founder name]",
    title: "[Founder title], Miss Otukpo",
    bio: "[Founder biography placeholder.]",
    photoUrl: null,
    socials: {},
    isPlaceholder: true,
    updatedAt: nowIso(),
  });
}

export async function updateFounder(input: FounderInput, actorId: string): Promise<FounderProfile> {
  ensureSeeded();
  await delay();
  const current = await getFounder();
  const updated: FounderProfile = {
    ...current,
    ...input,
    photoUrl: input.photoUrl ?? current.photoUrl,
    socials: input.socials ?? current.socials,
    isPlaceholder: input.name.includes("["),
    updatedAt: nowIso(),
  };
  writeJson(storageKeys.founder, updated);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "founder.updated",
    entityType: "founder",
    entityId: "founder",
    summary: "Updated the founder profile.",
  });
  return updated;
}
