import { create } from "zustand";
import type { Edition } from "@/types/models";

interface EditionState {
  editions: Edition[];
  currentEdition: Edition | null;
  setEditions: (editions: Edition[]) => void;
  setCurrentEdition: (edition: Edition | null) => void;
  upsertEdition: (edition: Edition) => void;
}

export const useEditionStore = create<EditionState>((set) => ({
  editions: [],
  currentEdition: null,
  setEditions: (editions) => set({ editions }),
  setCurrentEdition: (currentEdition) => set({ currentEdition }),
  upsertEdition: (edition) =>
    set((state) => {
      const exists = state.editions.some((item) => item.id === edition.id);
      return {
        editions: exists
          ? state.editions.map((item) => (item.id === edition.id ? edition : item))
          : [...state.editions, edition],
        currentEdition: edition.isCurrent ? edition : state.currentEdition,
      };
    }),
}));
