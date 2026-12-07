import { create } from "zustand";
import type { Registration } from "@/types/models";

interface RegistrationState {
  registrations: Registration[];
  myRegistration: Registration | null;
  setRegistrations: (registrations: Registration[]) => void;
  setMyRegistration: (registration: Registration | null) => void;
}

export const useRegistrationStore = create<RegistrationState>((set) => ({
  registrations: [],
  myRegistration: null,
  setRegistrations: (registrations) => set({ registrations }),
  setMyRegistration: (myRegistration) => set({ myRegistration }),
}));
