import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import type { Winner } from "@/types/models";
import { readJson, storageKeys } from "@/services/storage";

export async function getWinnerForEdition(editionId: string): Promise<Winner | null> {
  ensureSeeded();
  await delay();
  return (
    readJson<Winner[]>(storageKeys.winners, []).find(
      (winner) => winner.editionId === editionId,
    ) ?? null
  );
}
