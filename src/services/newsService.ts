import { nowIso } from "@/lib/dates";
import { createId } from "@/lib/ids";
import { AppError } from "@/types/errors";
import type { NewsPost } from "@/types/models";
import type { NewsInput } from "@/types/inputs";
import { ensureSeeded } from "@/services/seedService";
import { delay } from "@/services/delay";
import { appendAudit } from "@/services/auditService";
import { readJson, storageKeys, writeJson } from "@/services/storage";

export async function listPublishedNews(): Promise<NewsPost[]> {
  ensureSeeded();
  await delay();
  return readJson<NewsPost[]>(storageKeys.news, [])
    .filter((post) => post.status === "published")
    .sort((a, b) => Date.parse(b.publishedAt ?? b.createdAt) - Date.parse(a.publishedAt ?? a.createdAt));
}

export async function listAllNews(): Promise<NewsPost[]> {
  ensureSeeded();
  await delay();
  return readJson<NewsPost[]>(storageKeys.news, []).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

export async function getNewsBySlug(slug: string): Promise<NewsPost> {
  ensureSeeded();
  await delay();
  const post = readJson<NewsPost[]>(storageKeys.news, []).find(
    (item) => item.slug === slug && item.status === "published",
  );
  if (!post) throw new AppError("NOT_FOUND", "News post not found.");
  return post;
}

export async function saveNews(input: NewsInput, actorId: string): Promise<NewsPost> {
  ensureSeeded();
  await delay();
  const posts = readJson<NewsPost[]>(storageKeys.news, []);
  if (posts.some((post) => post.slug === input.slug && post.id !== input.id)) {
    throw new AppError("SLUG_TAKEN", "That slug is already in use.");
  }
  const existing = input.id ? posts.find((post) => post.id === input.id) : undefined;
  const now = nowIso();
  const post: NewsPost = {
    id: existing?.id ?? createId("news"),
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt,
    body: input.body,
    coverImage: input.coverImage ?? existing?.coverImage ?? null,
    status: input.status,
    author: existing?.author ?? "Admin",
    publishedAt: input.status === "published" ? (existing?.publishedAt ?? now) : null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  const next = existing ? posts.map((item) => (item.id === post.id ? post : item)) : [...posts, post];
  writeJson(storageKeys.news, next);
  await appendAudit({
    actorId,
    actorRole: "admin",
    action: "news.updated",
    entityType: "news",
    entityId: post.id,
    summary: `Saved news post ${post.title}.`,
  });
  return post;
}
