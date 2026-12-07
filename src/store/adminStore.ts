import { create } from "zustand";
import type { AuditLogEntry } from "@/types/audit";
import type { Winner } from "@/types/models";
import type { DrawResult } from "@/domain/draw";

interface AdminState {
  audit: AuditLogEntry[];
  lastDraw: DrawResult | null;
  overrideCount: number;
  lastWinner: Winner | null;
  setAudit: (audit: AuditLogEntry[]) => void;
  setLastDraw: (result: DrawResult | null) => void;
  setOverrideCount: (count: number) => void;
  setLastWinner: (winner: Winner | null) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  audit: [],
  lastDraw: null,
  overrideCount: 0,
  lastWinner: null,
  setAudit: (audit) => set({ audit }),
  setLastDraw: (lastDraw) => set({ lastDraw }),
  setOverrideCount: (overrideCount) => set({ overrideCount }),
  setLastWinner: (lastWinner) => set({ lastWinner }),
}));
