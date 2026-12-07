import type {
  ContestantProfile,
  Edition,
  EditionId,
  FounderProfile,
  NewsPost,
  NoQualifierResolution,
  Registration,
  Vote,
} from "@/types/models";

export interface SignupInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ProfileInput {
  displayName: string;
  age: number;
  location: string;
  bio: string;
  aboutMe: string;
  photoPlaceholders?: string[];
  socials?: ContestantProfile["socials"];
}

export type EditionInput = Omit<
  Edition,
  "id" | "createdAt" | "updatedAt" | "drawCommitment"
> & { isCurrent?: boolean };

export interface RegisterInput {
  editionId: EditionId;
  contestantId: string;
}

export interface MockPaymentInput {
  registrationId: string;
  amountMinor: number;
}

export interface DrawRunInput {
  editionId: EditionId;
  overrideReason?: string;
}

export interface RegistrationExitInput {
  registrationId: string;
  status: "withdrawn" | "disqualified";
  reason: string;
}

export interface OtpRequestInput {
  editionId: EditionId;
  phone: string;
}

export interface OtpVerifyInput {
  verificationId: string;
  code: string;
}

export interface CastVoteInput {
  editionId: EditionId;
  contestantId: string;
  verificationId: string;
}

export interface InvalidateVoteInput {
  voteId: string;
  reason: string;
}

export interface ThresholdConfirmInput {
  editionId: EditionId;
}

export interface NoQualifierInput {
  editionId: EditionId;
  resolution: NoQualifierResolution;
  reason: string;
  newThreshold?: number;
  newVotingClosesAt?: string;
}

export interface WinnerAnnounceInput {
  editionId: EditionId;
  contestantId?: string;
  reason?: string;
}

export interface NewsInput {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage?: string | null;
  status: NewsPost["status"];
}

export interface FounderInput {
  name: string;
  title: string;
  bio: string;
  photoUrl?: string | null;
  socials?: FounderProfile["socials"];
}

export interface RegistrationWithVoteCount {
  registration: Registration;
  votes: Vote[];
}
