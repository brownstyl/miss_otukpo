import { create } from "zustand";
import type { LeaderboardRow } from "@/types/views";
import type { Vote, VoterVerification } from "@/types/models";

interface VotingState {
  verification: VoterVerification | null;
  lastFour: string | null;
  myVotes: Vote[];
  leaderboard: LeaderboardRow[];
  setVerification: (verification: VoterVerification | null) => void;
  setLastFour: (lastFour: string | null) => void;
  addVote: (vote: Vote) => void;
  setLeaderboard: (leaderboard: LeaderboardRow[]) => void;
  clear: () => void;
}

export const useVotingStore = create<VotingState>((set) => ({
  verification: null,
  lastFour: null,
  myVotes: [],
  leaderboard: [],
  setVerification: (verification) => set({ verification }),
  setLastFour: (lastFour) => set({ lastFour }),
  addVote: (vote) => set((state) => ({ myVotes: [...state.myVotes, vote] })),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  clear: () => set({ verification: null, lastFour: null, myVotes: [], leaderboard: [] }),
}));
