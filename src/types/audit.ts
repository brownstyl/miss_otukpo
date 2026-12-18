import type { EditionId } from "@/types/models";

export type AuditAction =
  | "edition.created"
  | "edition.updated"
  | "edition.phase_changed"
  | "registration.paid"
  | "registration.withdrawn"
  | "registration.disqualified"
  | "draw.commitment"
  | "draw.run"
  | "draw.override"
  | "threshold.confirmed"
  | "threshold.lowered"
  | "voting.extended"
  | "edition.voided"
  | "winner.announced"
  | "winner.tiebreak"
  | "winner.inducted"
  | "refund.processed"
  | "vote.cast"
  | "vote.invalidated"
  | "voter.verified"
  | "news.updated"
  | "founder.updated"
  | "demo.role_switch"
  | "demo.phase_jump"
  | "demo.votes_added"
  | "demo.reset";

export interface AuditLogEntry {
  id: string;
  at: string;
  actorId: string | null;
  actorRole: "contestant" | "admin" | "system" | "demo";
  action: AuditAction;
  editionId: EditionId | null;
  entityType: string;
  entityId: string;
  summary: string;
  metadata: Record<string, unknown>;
}
