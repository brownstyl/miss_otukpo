export type NewsStatus = "draft" | "published";

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverImage: string | null;
  status: NewsStatus;
  author: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FounderProfile {
  id: "founder";
  name: string;
  title: string;
  bio: string;
  photoUrl: string | null;
  socials: { instagram?: string; x?: string; facebook?: string; linkedin?: string };
  isPlaceholder: boolean;
  updatedAt: string;
}
