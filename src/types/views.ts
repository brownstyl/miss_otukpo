import type {
  ContestantId,
  ContestantProfile,
  Edition,
  Registration,
  Winner,
} from "@/types/models";

export interface LeaderboardRow {
  contestantId: ContestantId;
  displayName: string;
  avatarGradient: string;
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
