import { createId } from "@/lib/ids";
import { nowIso } from "@/lib/dates";
import { hashPhone, normalizePhone, phoneLast4 } from "@/lib/phone";
import { sha256Hex } from "@/lib/hash";
import { portraitFor } from "@/lib/portrait";
import { AppError } from "@/types/errors";
import type { ContestantProfile, User } from "@/types/models";
import type { ProfileInput, SignupInput, LoginInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { readJson, readMeta, storageKeys, writeJson } from "@/services/storage";

interface Session {
  userId: string;
  role: User["role"];
  isDemo: boolean;
}

export async function signup(input: SignupInput): Promise<User> {
  ensureSeeded();
  await delay();
  const email = input.email.trim().toLowerCase();
  const users = readJson<User[]>(storageKeys.users, []);
  if (users.some((user) => user.email === email)) {
    throw new AppError("EMAIL_TAKEN", "An account with this email already exists.");
  }
  const phone = normalizePhone(input.phone);
  if (!phone) throw new AppError("AUTH_INVALID", "Enter a valid Nigerian phone number.");
  const salt = readMeta()?.salt ?? "sample-salt-v1";
  const user: User = {
    id: createId("usr"),
    role: "contestant",
    name: input.name.trim(),
    email,
    phoneHash: hashPhone(phone, salt),
    phoneLast4: phoneLast4(phone),
    passwordHash: sha256Hex(input.password),
    createdAt: nowIso(),
  };
  const profile: ContestantProfile = {
    id: createId("cst"),
    userId: user.id,
    displayName: input.name.trim(),
    age: 18,
    location: "Otukpo",
    bio: "",
    aboutMe: "",
    avatarGradient: "forest-gold",
    avatarUrl: portraitFor(input.name.trim()),
    photoPlaceholders: [],
    socials: {},
    isPublished: false,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  writeJson(storageKeys.users, [...users, user]);
  writeJson(storageKeys.profiles, [...readJson<ContestantProfile[]>(storageKeys.profiles, []), profile]);
  writeJson<Session>(storageKeys.session, { userId: user.id, role: user.role, isDemo: false });
  return user;
}

export async function login(input: LoginInput): Promise<User> {
  ensureSeeded();
  await delay();
  const email = input.email.trim().toLowerCase();
  const passwordHash = sha256Hex(input.password);
  const user = readJson<User[]>(storageKeys.users, []).find(
    (candidate) => candidate.email === email && candidate.passwordHash === passwordHash,
  );
  if (!user) throw new AppError("AUTH_INVALID", "Email or password is incorrect.");
  writeJson<Session>(storageKeys.session, { userId: user.id, role: user.role, isDemo: false });
  return user;
}

export async function logout(): Promise<void> {
  await delay();
  writeJson<Session | null>(storageKeys.session, null);
}

export async function getSessionUser(): Promise<User | null> {
  ensureSeeded();
  const session = readJson<Session | null>(storageKeys.session, null);
  if (!session) return null;
  return readJson<User[]>(storageKeys.users, []).find((user) => user.id === session.userId) ?? null;
}

export async function getProfileForUser(userId: string): Promise<ContestantProfile | null> {
  ensureSeeded();
  return readJson<ContestantProfile[]>(storageKeys.profiles, []).find(
    (profile) => profile.userId === userId,
  ) ?? null;
}

export async function saveProfile(userId: string, input: ProfileInput): Promise<ContestantProfile> {
  ensureSeeded();
  await delay();
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const index = profiles.findIndex((profile) => profile.userId === userId);
  if (index < 0) throw new AppError("NOT_FOUND", "Contestant profile not found.");
  const current = profiles[index]!;
  const updated: ContestantProfile = {
    ...current,
    ...input,
    socials: input.socials ?? current.socials,
    updatedAt: nowIso(),
  };
  profiles[index] = updated;
  writeJson(storageKeys.profiles, profiles);
  return updated;
}

export async function setProfilePublished(userId: string, published: boolean): Promise<ContestantProfile> {
  ensureSeeded();
  await delay();
  const profiles = readJson<ContestantProfile[]>(storageKeys.profiles, []);
  const index = profiles.findIndex((profile) => profile.userId === userId);
  if (index < 0) throw new AppError("NOT_FOUND", "Contestant profile not found.");
  profiles[index] = { ...profiles[index]!, isPublished: published, updatedAt: nowIso() };
  writeJson(storageKeys.profiles, profiles);
  return profiles[index]!;
}
