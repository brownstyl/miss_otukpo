export type AppErrorCode =
  | "AUTH_INVALID"
  | "EMAIL_TAKEN"
  | "SLUG_TAKEN"
  | "REGISTRATION_CLOSED"
  | "ALREADY_REGISTERED"
  | "VOTING_CLOSED"
  | "ALREADY_VOTED"
  | "SELF_VOTE_BLOCKED"
  | "DRAW_NOT_ALLOWED"
  | "DRAW_COMMITMENT_MISSING"
  | "DRAW_COMMITMENT_INVALID"
  | "OVERRIDE_LIMIT_REACHED"
  | "INVALID_REASON_REQUIRED"
  | "INVALID_INPUT"
  | "MOCK_FAILURE"
  | "THRESHOLD_NOT_READY"
  | "INVALID_TRANSITION"
  | "NOT_FOUND";

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(code: AppErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.details = details;
  }
}
