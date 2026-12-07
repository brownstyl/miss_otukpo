import type { RegistrationStatus } from "@/types/models";

export const registrationStatusLabel: Record<RegistrationStatus, string> = {
  draft: "Draft",
  paid: "Paid",
  registered: "Registered",
  selected: "Selected",
  not_selected: "Not selected",
  finalist: "Finalist",
  dropped: "Dropped",
  withdrawn: "Withdrawn",
  disqualified: "Disqualified",
  winner: "Winner",
};

export const registrationStatusVariant = {
  draft: "neutral",
  paid: "success",
  registered: "success",
  selected: "green",
  not_selected: "neutral",
  finalist: "green",
  dropped: "warning",
  withdrawn: "danger",
  disqualified: "danger",
  winner: "gold",
} as const;
