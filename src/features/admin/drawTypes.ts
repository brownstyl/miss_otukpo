import type { DrawResult } from "@/domain/draw";
import type { Edition } from "@/types/models";

export interface AdminDrawOutcome {
  edition: Edition;
  result: DrawResult;
  refundsCreated: number;
}
