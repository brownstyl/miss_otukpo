import { create } from "zustand";
import type { FounderProfile, NewsPost } from "@/types/models";

interface ContentState {
  news: NewsPost[];
  founder: FounderProfile | null;
  setNews: (news: NewsPost[]) => void;
  setFounder: (founder: FounderProfile | null) => void;
}

export const useContentStore = create<ContentState>((set) => ({
  news: [],
  founder: null,
  setNews: (news) => set({ news }),
  setFounder: (founder) => set({ founder }),
}));
