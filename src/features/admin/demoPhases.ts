import type { DemoPhase } from "@/types/views";

export const demoPhases: Array<{ phase: DemoPhase; label: string; hint: string }> = [
  { phase: "registration_open", label: "Registration Open", hint: "Signup, profile, and mock payment" },
  { phase: "registration_closed", label: "Registration Closed", hint: "Commitment published; draw pending" },
  { phase: "voting", label: "Voting", hint: "Default snapshot with live votes" },
  { phase: "results", label: "Results Ready", hint: "Threshold drops, refunds, carry-over" },
];
