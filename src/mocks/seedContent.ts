import type { AuditLogEntry } from "@/types/audit";
import type { FounderProfile, NewsPost, Winner } from "@/types/models";
import type { DrawResult } from "@/domain/draw";
import { seedToHex } from "@/lib/seededRng";
import { at, SAMPLE_SEED } from "@/mocks/seedUtils";

export interface SeedContentInput {
  editionId: string;
  adminId: string;
  seedHash: string | undefined;
  winnerIds: [string, string];
  finalistTarget: number;
  draw: DrawResult;
}

export function buildWinners({ winnerIds }: SeedContentInput): Winner[] {
  return [
    {
      id: "win_2026",
      editionId: "edt_2026",
      contestantId: winnerIds[0],
      voteCount: 214,
      method: "votes",
      reason: null,
      announcedAt: at(-400),
      announcedBy: "usr_000",
    },
    {
      id: "win_2025",
      editionId: "edt_2025",
      contestantId: winnerIds[1],
      voteCount: 180,
      method: "votes",
      reason: null,
      announcedAt: at(-800),
      announcedBy: "usr_000",
    },
  ];
}

export function buildNews(): NewsPost[] {
  const base = {
    coverImage: null,
    author: "Sample Admin",
  };
  return [
    {
      ...base,
      id: "news_001",
      slug: "welcome-to-miss-otukpo-2027",
      title: "Welcome to Miss Otukpo 2027",
      excerpt: "Sample update for the current edition.",
      body: "This is sample news copy for the prototype. Real announcements will replace it.",
      status: "published",
      publishedAt: at(-20),
      createdAt: at(-20),
      updatedAt: at(-20),
    },
    {
      ...base,
      id: "news_002",
      slug: "voting-is-open",
      title: "Voting is open",
      excerpt: "Sample voting announcement.",
      body: "Voting is open in this sample edition. This copy is placeholder content.",
      status: "published",
      publishedAt: at(-14),
      createdAt: at(-14),
      updatedAt: at(-14),
    },
    {
      ...base,
      id: "news_003",
      slug: "meet-the-finalists",
      title: "Meet the finalists",
      excerpt: "Sample finalist introduction.",
      body: "Meet the sample finalists. All names and profiles in this prototype are fictional.",
      status: "published",
      publishedAt: at(-12),
      createdAt: at(-12),
      updatedAt: at(-12),
    },
    {
      ...base,
      id: "news_004",
      slug: "sample-draft-post",
      title: "Sample draft",
      excerpt: "Draft only.",
      body: "This draft is visible only to the admin.",
      status: "draft",
      publishedAt: null,
      createdAt: at(-5),
      updatedAt: at(-5),
    },
  ];
}

export function buildFounder(): FounderProfile {
  return {
    id: "founder",
    name: "[Founder name]",
    title: "[Founder title], Miss Otukpo",
    bio: "[Founder biography placeholder — replace with the real story, background, and community impact.]",
    photoUrl: null,
    socials: {},
    isPlaceholder: true,
    updatedAt: at(-30),
  };
}

export function buildSeedAudit({
  editionId,
  adminId,
  seedHash,
  finalistTarget,
  draw,
}: SeedContentInput): AuditLogEntry[] {
  return [
    {
      id: "aud_seed_commitment",
      at: at(-17),
      actorId: adminId,
      actorRole: "admin",
      action: "draw.commitment",
      editionId,
      entityType: "edition",
      entityId: editionId,
      summary: "Published the sample draw commitment.",
      metadata: { seedHash },
    },
    {
      id: "aud_seed_draw",
      at: at(-14),
      actorId: adminId,
      actorRole: "admin",
      action: "draw.run",
      editionId,
      entityType: "edition",
      entityId: editionId,
      summary: "Ran the seeded sample draw.",
      metadata: {
        seed: SAMPLE_SEED,
        seedHex: seedToHex(SAMPLE_SEED),
        seedHash,
        commitmentVerified: true,
        drawNeeded: draw.drawNeeded,
        drawNumber: 1,
        finalistTarget,
        candidateIds: draw.orderedCandidateIds,
        selectedIds: draw.selectedIds,
        notSelectedIds: draw.notSelectedIds,
        algorithm: "mulberry32+fisher-yates",
      },
    },
  ];
}
