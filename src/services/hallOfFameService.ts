import { AppError } from "@/types/errors";
import type { ContestantProfile, Edition, Winner } from "@/types/models";
import { ensureSeeded } from "@/mocks/seed";
import { delay } from "@/services/delay";
import { readJson, storageKeys } from "@/services/storage";

export interface HallOfFameEntry {
  winner: Winner;
  edition: Edition;
  contestant: ContestantProfile | null;
}

export async function listHallOfFame(): Promise<HallOfFameEntry[]> {
  ensureSeeded();
  await delay();
  const winners = readJson<Winner[]>(storageKeys.winners, []);
  const editions = readJson<Edition[]>(storageKeys.editions, []);
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);

  return winners
    .map((winner) => {
      const edition = editions.find((item) => item.id === winner.editionId);
      if (!edition) throw new AppError("NOT_FOUND", "Winner edition not found.");
      return {
        winner,
        edition,
        contestant: profiles.find((item) => item.id === winner.contestantId) ?? null,
      };
    })
    .sort((a, b) => b.edition.year - a.edition.year);
}
