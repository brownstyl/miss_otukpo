import type { RegistrationStatus } from "@/types/models";

/**
 * The platform does not decide the winner from votes. The winner is decided at
 * the physical show and appointed by an admin; only an active finalist (or a
 * just-selected registration) may be appointed.
 */
export function isEligibleForWin(status: RegistrationStatus): boolean {
  return status === "finalist" || status === "selected";
}
