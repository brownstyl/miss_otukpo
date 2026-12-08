import { AppError } from "@/types/errors";
import { consumeMockFailure } from "@/services/mockFailure";

export async function delay(): Promise<void> {
  if (import.meta.env.MODE === "test") return;
  if (consumeMockFailure()) {
    throw new AppError("MOCK_FAILURE", "Simulated demo failure. Please try again.");
  }
  const ms = 300 + Math.floor(Math.random() * 301);
  await new Promise((resolve) => window.setTimeout(resolve, ms));
}
