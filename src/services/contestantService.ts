import { countValidVotes } from "@/domain/voting";
import { AppError } from "@/types/errors";
import type {
  ContestantProfile,
  Edition,
  Registration,
  RegistrationStatus,
  Vote,
} from "@/types/models";
import type { PublicContestant } from "@/types/views";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { readJson, storageKeys } from "@/services/storage";

const GALLERY_STATUSES: RegistrationStatus[] = [
  "paid",
  "registered",
  "selected",
  "finalist",
  "winner",
];

const PROFILE_STATUSES: RegistrationStatus[] = [
  ...GALLERY_STATUSES,
  "withdrawn",
  "disqualified",
];

function buildGallery(
  edition: Edition,
  registrations: Registration[],
  profiles: ContestantProfile[],
  votes: Vote[],
): PublicContestant[] {
  const rows = registrations
    .filter(
      (registration) =>
        registration.editionId === edition.id && GALLERY_STATUSES.includes(registration.status),
    )
    .map((registration) => {
      const profile = profiles.find((item) => item.id === registration.contestantId);
      if (!profile?.isPublished) return null;
      const validVotes = countValidVotes(votes, registration.contestantId, edition.id);
      return {
        contestantId: registration.contestantId,
        profile,
        registration,
        validVotes,
        rank: null as number | null,
        meetsThreshold: validVotes >= edition.minimumVotes,
        isTrending: false,
      };
    })
    .filter((row): row is PublicContestant => row !== null)
    .sort(
      (a, b) =>
        b.validVotes - a.validVotes || a.profile.displayName.localeCompare(b.profile.displayName),
    );

  return rows.map((row, index) => ({
    ...row,
    rank: index + 1,
    isTrending: index === 0 && row.validVotes > 0,
  }));
}

function readBundle() {
  return {
    editions: readJson<Edition[]>(storageKeys.editions, []),
    registrations: readJson<Registration[]>(storageKeys.registrations, []),
    profiles: readJson<ContestantProfile[]>(storageKeys.profiles, []),
    votes: readJson<Vote[]>(storageKeys.votes, []),
  };
}

export async function listPublicContestants(editionId: string): Promise<PublicContestant[]> {
  ensureSeeded();
  await delay();
  const { editions, registrations, profiles, votes } = readBundle();
  const edition = editions.find((item) => item.id === editionId);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");
  return buildGallery(edition, registrations, profiles, votes);
}

export async function getPublicContestant(
  editionId: string,
  contestantId: string,
): Promise<PublicContestant | null> {
  ensureSeeded();
  await delay();
  const { editions, registrations, profiles, votes } = readBundle();
  const edition = editions.find((item) => item.id === editionId);
  if (!edition) throw new AppError("NOT_FOUND", "Edition not found.");

  const registration = registrations.find(
    (item) => item.editionId === editionId && item.contestantId === contestantId,
  );
  if (!registration || !PROFILE_STATUSES.includes(registration.status)) return null;

  const profile = profiles.find((item) => item.id === contestantId);
  if (!profile) return null;

  const gallery = buildGallery(edition, registrations, profiles, votes);
  const ranked = gallery.find((row) => row.contestantId === contestantId);
  if (ranked) return ranked;

  if (!profile.isPublished) return null;
  const validVotes = countValidVotes(votes, contestantId, editionId);
  return {
    contestantId,
    profile,
    registration,
    validVotes,
    rank: null,
    meetsThreshold: validVotes >= edition.minimumVotes,
    isTrending: false,
  };
}
