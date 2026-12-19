# Miss Otukpo — Data Model

> Phase 0 contract · Last updated: 2026-12-18
> Types are implemented in `src/types/models.ts` in Phase 2. IDs are strings with readable prefixes (`usr_`, `edt_`, `reg_`, `vote_`). Dates are ISO 8601 strings in UTC; display converts to Africa/Lagos.

## 1. Enumerations

```ts
export type Role = "visitor" | "contestant" | "admin";

export type EditionStatus =
  | "draft"
  | "registration_open"
  | "registration_closed"
  | "voting_open"
  | "voting_closed"
  | "completed"
  | "voided";

export type RegistrationStatus =
  | "draft"
  | "paid"
  | "registered"
  | "selected"
  | "not_selected"
  | "finalist"
  | "dropped"
  | "withdrawn"
  | "disqualified"
  | "winner";

export type VotingMode = "per_edition" | "per_contestant";

export type SelfVotingMode =
  | "allowed"
  | "block_own_entry"
  | "blocked";

export type NoQualifierResolution =
  | "lower_threshold"
  | "extend_voting"
  | "void_edition";

export type CarryOverFeeRule = "pay_again" | "free_entry";

export type ThresholdDropRefundPolicy =
  | "full_refund"
  | "partial_refund"
  | "no_refund";

export type PaymentStatus = "pending" | "paid" | "failed";

export type RefundStatus = "pending" | "processed" | "reversed";

export type RefundReason =
  | "not_selected"
  | "threshold_dropped"
  | "withdrawn"
  | "disqualified"
  | "edition_voided";

export type NewsStatus = "draft" | "published";

/**
 * New winner records always use "physical_pageant": the winner is decided at
 * the physical show and appointed by an admin. "votes" and "admin_tiebreak"
 * are legacy values kept only for seeded historical records; no current flow
 * writes them (see 06-business-rules.md §7).
 */
export type WinnerMethod = "votes" | "admin_tiebreak" | "physical_pageant";

export type DrawTransparencyMode =
  | "committed_hash"
  | "live_public"
  | "audit_only";
```

## 2. Entities

```ts
export type UserId = string;
export type ContestantId = string;
export type EditionId = string;

export interface User {
  id: UserId;
  role: "contestant" | "admin";
  name: string;
  email: string;
  /** Salted SHA-256 hash. The full number is never stored. */
  phoneHash: string;
  /** Last four digits only, for display. */
  phoneLast4: string;
  /** Mock-only credential hash; a real backend owns auth. */
  passwordHash: string;
  createdAt: string;
}

export interface ContestantProfile {
  id: ContestantId;
  userId: UserId;
  displayName: string;
  age: number;
  location: string;
  bio: string;
  aboutMe: string;
  /** Deterministic gradient token, e.g. "jade-gold". */
  avatarGradient: string;
  /** Placeholder image identifiers; no uploads in this prototype. */
  photoPlaceholders: string[];
  socials: {
    instagram?: string;
    x?: string;
    facebook?: string;
  };
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DrawCommitment {
  /** SHA-256 of the draw seed, published before registration closes. */
  seedHash: string;
  committedAt: string;
  /** Null until the draw reveals the seed. */
  revealedSeed: string | null;
  revealedAt: string | null;
  /** The audit entry that published the commitment. */
  auditEntryId: string;
}

export interface Edition {
  id: EditionId;
  name: string;
  year: number;
  slug: string;
  currency: "NGN";
  /** Minor units (kobo); ₦2,000 = 200000. */
  registrationFeeMinor: number;
  registrationOpensAt: string;
  registrationClosesAt: string;
  /** Number of finalists the admin wants. */
  finalistTarget: number;
  votingOpensAt: string;
  votingClosesAt: string;
  minimumVotes: number;
  contestDate: string;
  status: EditionStatus;
  /** BOSS DECISION content; see 06 and 10. */
  votingMode: VotingMode;
  /** Open decision; prototype default is "block_own_entry". */
  selfVotingMode: SelfVotingMode;
  drawTransparencyMode: DrawTransparencyMode;
  noQualifierResolution: NoQualifierResolution;
  carryOverFeeRule: CarryOverFeeRule;
  thresholdDropRefundPolicy: ThresholdDropRefundPolicy;
  isCurrent: boolean;
  /** Transparency mode (a): hash published before registration closes. */
  drawCommitment: DrawCommitment | null;
  createdAt: string;
  updatedAt: string;
}

export interface Registration {
  id: string;
  editionId: EditionId;
  contestantId: ContestantId;
  status: RegistrationStatus;
  paymentId: string | null;
  refundId: string | null;
  registeredAt: string | null;
  paidAt: string | null;
  selectedAt: string | null;
  droppedAt: string | null;
  /** Set when marked dropped by the threshold. */
  carriedOverToEditionId: EditionId | null;
  /** True when dropped by the threshold and flagged for next season. */
  isCarriedOver: boolean;
  /** Groups registrations resolved in the same draw. */
  drawBatchId: string | null;
  /** Reason shown for terminal admin statuses (withdrawn/disqualified). */
  statusReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  registrationId: string;
  editionId: EditionId;
  amountMinor: number;
  currency: "NGN";
  status: PaymentStatus;
  provider: "mock";
  reference: string;
  createdAt: string;
  paidAt: string | null;
}

export interface Refund {
  id: string;
  paymentId: string;
  registrationId: string;
  amountMinor: number;
  currency: "NGN";
  status: RefundStatus;
  reason: RefundReason;
  createdAt: string;
  processedAt: string | null;
  note: string | null;
}

export interface VoterVerification {
  id: string;
  editionId: EditionId;
  phoneHash: string;
  phoneLast4: string;
  otpRequestedAt: string;
  /** Prototype challenges expire after 10 minutes. */
  expiresAt: string;
  verifiedAt: string | null;
  attempts: number;
  status: "pending" | "verified" | "expired";
}

export interface Vote {
  id: string;
  editionId: EditionId;
  contestantId: ContestantId;
  voterVerificationId: string;
  voterPhoneHash: string;
  voterPhoneLast4: string;
  /**
   * Votes are append-only and are never edited or deleted. An admin may
   * mark a vote invalid; the record and its identity stay intact.
   */
  createdAt: string;
  invalidatedAt: string | null;
  invalidReason: string | null;
}

export interface Winner {
  id: string;
  editionId: EditionId;
  contestantId: ContestantId;
  /**
   * Snapshot of valid votes at appointment; never recalculated. Recorded for
   * history only — it does not decide the winner.
   */
  voteCount: number;
  method: WinnerMethod;
  reason: string | null;
  /** Appointment timestamp and actor (field names kept for compatibility). */
  announcedAt: string;
  announcedBy: string;
}

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown; rendered with a minimal allow-listed renderer. */
  body: string;
  coverImage: string | null;
  status: NewsStatus;
  author: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FounderProfile {
  id: "founder";
  name: string;
  title: string;
  bio: string;
  photoUrl: string | null;
  socials: {
    instagram?: string;
    x?: string;
    facebook?: string;
    linkedin?: string;
  };
  /** Demo content remains placeholder until real facts are supplied. */
  isPlaceholder: boolean;
  updatedAt: string;
}

/**
 * `winner.announced` and `winner.tiebreak` are legacy seed-only values; the
 * only active winner action is `winner.inducted` (physical-show appointment).
 */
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
  /**
   * Action-specific facts, e.g. draw seed and ordered contestant IDs,
   * threshold value, winner appointment snapshot.
   */
  metadata: Record<string, unknown>;
}
```

## 3. Relationships

```mermaid
erDiagram
    USER ||--o| CONTESTANT_PROFILE : owns
    CONTESTANT_PROFILE ||--o{ REGISTRATION : enters
    EDITION ||--o{ REGISTRATION : receives
    REGISTRATION ||--o| PAYMENT : has
    PAYMENT ||--o| REFUND : may_have
    REGISTRATION ||--o{ VOTE : receives
    EDITION ||--o{ VOTE : scopes
    VOTER_VERIFICATION ||--o{ VOTE : authorizes
    EDITION ||--o| WINNER : produces
    CONTESTANT_PROFILE ||--o{ NEWS_POST : author_optional
    EDITION ||--o{ AUDIT_LOG_ENTRY : traces
```

Relationship notes:

- One `User` owns one `ContestantProfile`.
- A contestant may have many registrations over several editions; at most one per edition.
- Each registration has at most one payment and at most one refund. A refund references the payment it reverses.
- Votes reference a verified `VoterVerification`; a verification can authorize one vote (per edition) or several (per contestant mode).
- An edition has at most one `Winner`.
- Audit entries may reference any entity and are append-only.

## 4. Invariants

1. `finalistTarget >= 1`; `minimumVotes >= 0`; `registrationFeeMinor >= 0`.
2. `registrationClosesAt > registrationOpensAt`; `votingClosesAt > votingOpensAt`.
3. At most one edition has `isCurrent = true`.
4. A contestant has at most one registration per edition (unique `editionId + contestantId`).
5. Registration transitions follow `06-business-rules.md`; illegal transitions throw `AppError`.
6. A vote is created only from a verification with `status = "verified"` belonging to the same edition, and only while `votingOpen`.
7. Uniqueness of votes:
   - `per_edition`: `(editionId, voterPhoneHash)` is unique.
   - `per_contestant`: `(editionId, voterPhoneHash, contestantId)` is unique.
   - Uniqueness applies even when a vote is later marked invalid; invalidation does not reopen the phone's eligibility.
8. Votes are append-only: no service edits or deletes a vote. An admin may set `invalidatedAt` and `invalidReason`; the original vote record and phone hash remain intact.
9. Invalid votes are excluded from vote counts, leaderboards, and threshold evaluation.
10. `Winner.contestantId` must be a registration with status `finalist` (or `selected`) at appointment time and must not be `dropped`, `withdrawn`, or `disqualified`. The winner is appointed by an admin after the physical show with `method = "physical_pageant"`; the platform never calculates a winner from votes.
11. `Winner.voteCount` is a snapshot of valid votes at appointment; later vote records cannot change it and it does not decide the winner.
12. A registration can be refunded only when `not_selected`, `dropped` under the refund policy, `withdrawn`/`disqualified` under the pending refund decision, or the edition is voided. Selected finalists who competed are non-refundable.
13. Full phone numbers never appear in models, UI, or seed data. Only `phoneHash` and `phoneLast4` are allowed.
14. Every admin action that changes edition outcomes writes an `AuditLogEntry` in the same service call.
15. `drawCommitment.revealedSeed` must hash to `drawCommitment.seedHash` before it is used or displayed; a mismatch blocks the draw.
16. An appointed `winner` cannot be moved to `withdrawn` or `disqualified` in the prototype; that would require a separate business decision and flow.
17. Self-voting is evaluated by comparing the voter's normalized phone hash with the contestant's registered phone hash. Under `block_own_entry` (prototype default), the contestant's own phone cannot vote for her entry; under `blocked`, a verified contestant cannot vote at all; under `allowed`, no self-vote restriction applies. Raw phone numbers are never compared or displayed.

## 5. Derived view models (not persisted)

```ts
export interface LeaderboardRow {
  contestantId: ContestantId;
  displayName: string;
  avatarGradient: string;
  /** Valid votes only; invalid votes are excluded. */
  votes: number;
  rank: number;
  isTrending: boolean;
  meetsThreshold: boolean;
}

export interface EditionStats {
  paidRegistrations: number;
  finalists: number;
  votesCast: number;
  uniqueVoters: number;
  mockRevenueMinor: number;
  mockRefundedMinor: number;
  daysToNextMilestone: number;
}
```

Derived views are computed in domain selectors or hooks; they are never stored to avoid drift.

## 6. Storage keys

| Key | Contents |
|---|---|
| `miss-otukpo:v1:meta` | `{ schemaVersion, seededAt, salt }` |
| `miss-otukpo:v1:users` | `User[]` |
| `miss-otukpo:v1:profiles` | `ContestantProfile[]` |
| `miss-otukpo:v1:editions` | `Edition[]` |
| `miss-otukpo:v1:registrations` | `Registration[]` |
| `miss-otukpo:v1:payments` | `Payment[]` |
| `miss-otukpo:v1:refunds` | `Refund[]` |
| `miss-otukpo:v1:verifications` | `VoterVerification[]` |
| `miss-otukpo:v1:votes` | `Vote[]` |
| `miss-otukpo:v1:winners` | `Winner[]` |
| `miss-otukpo:v1:news` | `NewsPost[]` |
| `miss-otukpo:v1:founder` | `FounderProfile` |
| `miss-otukpo:v1:audit` | `AuditLogEntry[]` |
| `miss-otukpo:v1:drawSeeds` | `Record<EditionId, number>` — committed seeds held privately until the draw reveals them |
| `miss-otukpo:v1:session` | `{ userId, role, isDemo }` |
| `miss-otukpo:v1:demo` | Demo panel state |
