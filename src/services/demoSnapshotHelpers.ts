import { nowIso } from "@/lib/dates";
import type { ContestantProfile, EditionId, Payment, Registration } from "@/types/models";

const DAY = 86_400_000;

export function at(days: number): string {
  return new Date(Date.now() + days * DAY).toISOString();
}

export function resetRegistrations(
  registrations: Registration[],
  editionId: EditionId,
  paidAt: string,
): Registration[] {
  return registrations.map((registration) =>
    registration.editionId === editionId
      ? {
          ...registration,
          status: "registered",
          refundId: null,
          selectedAt: null,
          droppedAt: null,
          carriedOverToEditionId: null,
          isCarriedOver: false,
          drawBatchId: null,
          statusReason: null,
          registeredAt: paidAt,
          paidAt,
          updatedAt: nowIso(),
        }
      : registration,
  );
}

export function resetPayments(
  payments: Payment[],
  editionId: EditionId,
  paidAt: string,
): Payment[] {
  return payments.map((payment) =>
    payment.editionId === editionId ? { ...payment, createdAt: paidAt, paidAt } : payment,
  );
}

export function publishCurrentProfiles(
  profiles: ContestantProfile[],
  unpublishedId?: string,
): ContestantProfile[] {
  return profiles.map((profile) => {
    const value = Number(profile.id.split("_")[1]);
    if (!Number.isInteger(value) || value < 1 || value > 14) return profile;
    return { ...profile, isPublished: profile.id !== unpublishedId, updatedAt: nowIso() };
  });
}
