export type UserId = string;
export type ContestantId = string;
export type EditionId = string;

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
export type SelfVotingMode = "allowed" | "block_own_entry" | "blocked";
export type NoQualifierResolution = "lower_threshold" | "extend_voting" | "void_edition";
export type CarryOverFeeRule = "pay_again" | "free_entry";
export type ThresholdDropRefundPolicy = "full_refund" | "partial_refund" | "no_refund";
export type DrawTransparencyMode = "committed_hash" | "live_public" | "audit_only";
export type PaymentStatus = "pending" | "paid" | "failed";
export type RefundStatus = "pending" | "processed" | "reversed";
export type RefundReason = "not_selected" | "threshold_dropped" | "withdrawn" | "disqualified" | "edition_voided";
export type NewsStatus = "draft" | "published";
export type WinnerMethod = "votes" | "admin_tiebreak";

export interface User {
  id: UserId;
  role: "contestant" | "admin";
  name: string;
  email: string;
  phoneHash: string;
  phoneLast4: string;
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
  avatarGradient: string;
  photoPlaceholders: string[];
  socials: { instagram?: string; x?: string; facebook?: string };
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DrawCommitment {
  seedHash: string;
  committedAt: string;
  revealedSeed: string | null;
  revealedAt: string | null;
  auditEntryId: string;
}

export interface Edition {
  id: EditionId;
  name: string;
  year: number;
  slug: string;
  currency: "NGN";
  registrationFeeMinor: number;
  registrationOpensAt: string;
  registrationClosesAt: string;
  finalistTarget: number;
  votingOpensAt: string;
  votingClosesAt: string;
  minimumVotes: number;
  contestDate: string;
  status: EditionStatus;
  votingMode: VotingMode;
  selfVotingMode: SelfVotingMode;
  drawTransparencyMode: DrawTransparencyMode;
  noQualifierResolution: NoQualifierResolution;
  carryOverFeeRule: CarryOverFeeRule;
  thresholdDropRefundPolicy: ThresholdDropRefundPolicy;
  isCurrent: boolean;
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
  carriedOverToEditionId: EditionId | null;
  isCarriedOver: boolean;
  drawBatchId: string | null;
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
  createdAt: string;
  invalidatedAt: string | null;
  invalidReason: string | null;
}

export interface Winner {
  id: string;
  editionId: EditionId;
  contestantId: ContestantId;
  voteCount: number;
  method: WinnerMethod;
  reason: string | null;
  announcedAt: string;
  announcedBy: string;
}

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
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
  socials: { instagram?: string; x?: string; facebook?: string; linkedin?: string };
  isPlaceholder: boolean;
  updatedAt: string;
}

