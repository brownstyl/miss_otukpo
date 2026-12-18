import { sha256Hex } from "@/lib/hash";
import { portraitFor } from "@/lib/portrait";
import { phoneLast4 } from "@/lib/phone";
import type { ContestantProfile, User } from "@/types/models";
import {
  sampleFinalists,
  sampleHistoricalWinners,
  sampleNotSelected,
  type SamplePerson,
} from "@/mocks/sampleNames";
import { at, SAMPLE_PASSWORD } from "@/mocks/seedUtils";

export interface SeedPeople {
  users: User[];
  profiles: ContestantProfile[];
  admin: User;
  historicalWinnerIds: [string, string];
}

function userFor(
  salt: string,
  index: number,
  name: string,
  email: string,
  phone: string,
): User {
  return {
    id: `usr_${String(index).padStart(3, "0")}`,
    role: index === 0 ? "admin" : "contestant",
    name,
    email,
    phoneHash: sha256Hex(`${salt}:${phone}`),
    phoneLast4: phoneLast4(phone),
    passwordHash: sha256Hex(SAMPLE_PASSWORD),
    createdAt: at(-90),
  };
}

function profileFor(
  index: number,
  userId: string,
  person: SamplePerson,
): ContestantProfile {
  return {
    id: `cst_${String(index).padStart(3, "0")}`,
    userId,
    displayName: person.name,
    age: person.age,
    location: person.location,
    bio: `${person.name} is a sample contestant profile for the Miss Otukpo prototype.`,
    aboutMe:
      "This placeholder biography exists so the prototype can demonstrate profiles without using a real person's story.",
    avatarGradient: person.gradient,
    avatarUrl: portraitFor(person.name),
    photoPlaceholders: [person.gradient, "gold-forest", "ivory-jade"],
    socials: {},
    isPublished: true,
    createdAt: at(-70),
    updatedAt: at(-20),
  };
}

export function buildPeople(salt: string): SeedPeople {
  const admin = userFor(salt, 0, "Sample Admin", "admin@example.com", "+2348000000000");
  const all = [...sampleFinalists, ...sampleNotSelected];
  const users = [admin];
  const profiles: ContestantProfile[] = [];

  all.forEach((person, index) => {
    const user = userFor(
      salt,
      index + 1,
      person.name,
      index === 0 ? "contestant@example.com" : `contestant${index + 1}@example.com`,
      `+234803000${String(index + 1).padStart(4, "0")}`,
    );
    users.push(user);
    profiles.push(profileFor(index + 1, user.id, person));
  });

  // Archived winners get their own profiles so the Hall of Fame never shows a
  // current-edition contestant as a past winner.
  const historical = sampleHistoricalWinners.map((person, index) => {
    const userIndex = all.length + index + 1;
    const user = userFor(
      salt,
      userIndex,
      person.name,
      `history-${index + 1}@example.com`,
      `+234804000${String(index + 1).padStart(4, "0")}`,
    );
    users.push(user);
    const profile: ContestantProfile = {
      ...profileFor(userIndex, user.id, person),
      // Archived winners are shown by the Hall of Fame, not the current gallery.
      isPublished: false,
    };
    profiles.push(profile);
    return profile;
  });

  return {
    users,
    profiles,
    admin,
    historicalWinnerIds: [historical[0]!.id, historical[1]!.id] as [string, string],
  };
}
