import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate } from "@/lib/format";
import type { NewsPost } from "@/types/models";

export function NewsCard({ post }: { post: NewsPost }) {
  return (
    <Link
      to={`/news/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-soft transition hover:border-gold-500 hover:shadow-lift"
    >
      <div
        aria-hidden="true"
        className="aspect-[16/9] bg-gradient-to-br from-forest-700 via-gold-300 to-ivory-100"
      />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
          {formatDate(post.publishedAt)}
        </p>
        <h2 className="mt-2 font-display text-xl font-semibold text-ink-900">{post.title}</h2>
        <p className="mt-2 line-clamp-3 text-body text-ink-600">{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-caption font-semibold text-forest-800 group-hover:text-forest-900">
          Read update
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
