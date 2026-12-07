import type { ContestantId } from "@/types/models";

export interface LeaderboardRow {
  contestantId: ContestantId;
  displayName: string;
  avatarGradient: string;
  votes: number;
  rank: number;
  isTrending: boolean;
  meetsThreshold: boolean;
}
