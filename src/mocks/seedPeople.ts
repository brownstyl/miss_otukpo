import { sha256Hex } from "@/lib/hash";
import { phoneLast4 } from "@/lib/phone";
import type { ContestantProfile, User } from "@/types/models";
import { sampleFinalists, sampleNotSelected } from "@/mocks/sampleNames";
import { at, SAMPLE_PASSWORD, SAMPLE_SALT } from "@/mocks/seedUtils";

export interface SeedPeople {
  users: User[];
  profiles: ContestantProfile[];
  admin: User;
}

function userFor(index: number, name: string, email: string, phone: string): User {
  return {
    id: `usr_${String(index).padStart(3, "0")}`,
    role: index === 0 ? "admin" : "contestant",
    name,
    email,
    phoneHash: sha256Hex(`${SAMPLE_SALT}:${phone}`),
    phoneLast4: phoneLast4(phone),
    passwordHash: sha256Hex(SAMPLE_PASSWORD),
    createdAt: at(-90),
  };
}

function profileFor(
  index: number,
  userId: string,
  person: (typeof sampleFinalists)[number],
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
    photoPlaceholders: [person.gradient, "gold-forest", "ivory-jade"],
    socials: {},
    isPublished: true,
    createdAt: at(-70),
    updatedAt: at(-20),
  };
}

export function buildPeople(): SeedPeople {
  const admin = userFor(0, "Sample Admin", "admin@example.com", "+2348000000000");
  const all = [...sampleFinalists, ...sampleNotSelected];
  const users = [admin];
  const profiles: ContestantProfile[] = [];

  all.forEach((person, index) => {
    const user = userFor(
      index + 1,
      person.name,
      index === 0
        ? "contestant@example.com"
        : `contestant${index + 1}@example.com`,
      `+234803000${String(index + 1).padStart(4, "0")}`,
    );
    users.push(user);
    profiles.push(profileFor(index + 1, user.id, person));
  });

  return { users, profiles, admin };
}
