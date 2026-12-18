import { countValidVotes } from "@/domain/voting";
import { AppError } from "@/types/errors";
import type { ContestantProfile, Edition, Registration, Vote } from "@/types/models";
import type { LeaderboardRow } from "@/types/views";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { readJson, storageKeys } from "@/services/storage";

export async function getLeaderboard(editionId: string): Promise<LeaderboardRow[]> {
  ensureSeeded();
  await delay();
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const edition = editions.find((item) => item.id === editionId);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");

  const registrations = readJson<Registration[]>(storageKeys.registrations, []).filter(
    (registration) => registration.editionId === editionId && registration.status === "finalist",
  );
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const votes = readJson<Vote[]>(storageKeys.votes, []);

  const rows = registrations
    .map((registration) => {
      const profile = profiles.find((item) => item.id === registration.contestantId);
      const votesForContestant = countValidVotes(votes, registration.contestantId, editionId);
      return {
        contestantId: registration.contestantId,
        displayName: profile?.displayName ?? "Contestant",
        avatarGradient: profile?.avatarGradient ?? "forest-gold",
        avatarUrl: profile?.avatarUrl ?? null,
        votes: votesForContestant,
        rank: 0,
        isTrending: false,
        meetsThreshold: votesForContestant >= edition.minimumVotes,
      };
    })
    .sort((a, b) => b.votes - a.votes);

  return rows.map((row, index) => ({ ...row, rank: index + 1, isTrending: index === 0 }));
}
