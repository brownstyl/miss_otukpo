import { countValidVotes } from "@/domain/voting";
import { nextMilestone } from "@/lib/dates";
import { AppError } from "@/types/errors";
import type {
  ContestantProfile,
  Edition,
  Payment,
  Refund,
  Registration,
  User,
  Vote,
} from "@/types/models";
import type { AdminRegistrationRow, AdminVoteRow, EditionStats } from "@/types/views";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { readJson, storageKeys } from "@/services/storage";

function readEdition(editionId: string): Edition {
  const edition = readJson<Edition[]>(storageKeys.editions, []).find((item) => item.id === editionId);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");
  return edition;
}

export async function getEditionStats(editionId: string): Promise<EditionStats> {
  ensureSeeded();
  await delay();
  const edition = readEdition(editionId);
  const registrations = readJson<Registration[]>(storageKeys.registrations, []).filter(
    (item) => item.editionId === editionId,
  );
  const registrationIds = new Set(registrations.map((item) => item.id));
  const payments = readJson<Payment[]>(storageKeys.payments, []).filter(
    (item) => item.editionId === editionId && item.status === "paid",
  );
  const refunds = readJson<Refund[]>(storageKeys.refunds, []).filter(
    (item) => registrationIds.has(item.registrationId) && item.status === "processed",
  );
  const votes = readJson<Vote[]>(storageKeys.votes, []).filter(
    (item) => item.editionId === editionId,
  );
  const validVotes = votes.filter((item) => item.invalidatedAt === null).length;
  const next = nextMilestone(edition);

  return {
    paidRegistrations: payments.length,
    finalists: registrations.filter(
      (item) => item.status === "finalist" || item.status === "winner",
    ).length,
    votesCast: validVotes,
    uniqueVoters: new Set(votes.map((item) => item.voterPhoneHash)).size,
    mockRevenueMinor: payments.reduce((sum, item) => sum + item.amountMinor, 0),
    mockRefundedMinor: refunds.reduce((sum, item) => sum + item.amountMinor, 0),
    invalidVotes: votes.length - validVotes,
    daysToNextMilestone: next
      ? Math.max(0, Math.ceil((Date.parse(next.at) - Date.now()) / 86_400_000))
      : 0,
  };
}

export async function listAdminRegistrations(
  editionId: string,
): Promise<AdminRegistrationRow[]> {
  ensureSeeded();
  await delay();
  readEdition(editionId);

  const registrations = readJson<Registration[]>(storageKeys.registrations, []).filter(
    (item) => item.editionId === editionId,
  );
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const users = readJson<User[]>(storageKeys.users, []);
  const payments = readJson<Payment[]>(storageKeys.payments, []);
  const refunds = readJson<Refund[]>(storageKeys.refunds, []);
  const votes = readJson<Vote[]>(storageKeys.votes, []);

  return registrations
    .map((registration) => {
      const profile = profiles.find((item) => item.id === registration.contestantId) ?? null;
      const user = profile
        ? users.find((item) => item.id === profile.userId) ?? null
        : null;
      return {
        registration,
        profile,
        user,
        payment: payments.find((item) => item.id === registration.paymentId) ?? null,
        refund:
          refunds.find(
            (item) =>
              item.id === registration.refundId || item.registrationId === registration.id,
          ) ?? null,
        validVotes: countValidVotes(votes, registration.contestantId, editionId),
      };
    })
    .sort((a, b) =>
      (b.registration.registeredAt ?? b.registration.createdAt).localeCompare(
        a.registration.registeredAt ?? a.registration.createdAt,
      ),
    );
}

export async function listAdminVotes(editionId: string): Promise<AdminVoteRow[]> {
  ensureSeeded();
  await delay();
  readEdition(editionId);

  const votes = readJson<Vote[]>(storageKeys.votes, [])
    .filter((item) => item.editionId === editionId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);

  return votes.map((vote) => ({
    vote,
    contestantName:
      profiles.find((profile) => profile.id === vote.contestantId)?.displayName ?? "Contestant",
  }));
}
