import { AppError } from "@/types/errors";
import type { RegistrationStatus } from "@/types/models";

const transitions: Record<RegistrationStatus, RegistrationStatus[]> = {
  draft: ["paid", "withdrawn", "disqualified"],
  paid: ["registered", "withdrawn", "disqualified"],
  registered: ["selected", "not_selected", "withdrawn", "disqualified"],
  selected: ["finalist", "registered", "withdrawn", "disqualified"],
  not_selected: ["registered"],
  finalist: ["dropped", "winner", "registered", "withdrawn", "disqualified"],
  dropped: [],
  withdrawn: [],
  disqualified: [],
  winner: [],
};

export function canTransition(from: RegistrationStatus, to: RegistrationStatus): boolean {
  return transitions[from].includes(to);
}

export function assertTransition(from: RegistrationStatus, to: RegistrationStatus): void {
  if (!canTransition(from, to)) {
    throw new AppError("INVALID_TRANSITION", `Cannot move registration from ${from} to ${to}.`);
  }
}

export function isTerminal(status: RegistrationStatus): boolean {
  return ["not_selected", "dropped", "withdrawn", "disqualified", "winner"].includes(status);
}

export function isEligibleFinalist(status: RegistrationStatus): boolean {
  return status === "finalist";
}

export function isActiveRegistration(status: RegistrationStatus): boolean {
  return ["draft", "paid", "registered", "selected", "finalist"].includes(status);
}

export function canBeWithdrawnOrDisqualified(status: RegistrationStatus): boolean {
  return status !== "winner" && !isTerminal(status);
}
