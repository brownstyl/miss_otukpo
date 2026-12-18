import type {
  ContestantId,
  ContestantProfile,
  Edition,
  Payment,
  Refund,
  Registration,
  User,
  Vote,
  Winner,
} from "@/types/models";

export interface LeaderboardRow {
  contestantId: ContestantId;
  displayName: string;
  avatarGradient: string;
  avatarUrl?: string | null;
  votes: number;
  rank: number;
  isTrending: boolean;
  meetsThreshold: boolean;
}

export interface PublicContestant {
  contestantId: string;
  profile: ContestantProfile;
  registration: Registration;
  validVotes: number;
  rank: number | null;
  meetsThreshold: boolean;
  isTrending: boolean;
}

export interface HallOfFameEntry {
  winner: Winner;
  edition: Edition;
  contestant: ContestantProfile | null;
}

export type DemoPhase = "registration_open" | "registration_closed" | "voting" | "results";
export type DemoRole = "visitor" | "contestant" | "admin";

export interface AdminRegistrationRow {
  registration: Registration;
  profile: ContestantProfile | null;
  user: User | null;
  payment: Payment | null;
  refund: Refund | null;
  validVotes: number;
}

export interface AdminVoteRow {
  vote: Vote;
  contestantName: string;
}

export interface EditionStats {
  paidRegistrations: number;
  finalists: number;
  votesCast: number;
  uniqueVoters: number;
  mockRevenueMinor: number;
  mockRefundedMinor: number;
  invalidVotes: number;
  daysToNextMilestone: number;
}
