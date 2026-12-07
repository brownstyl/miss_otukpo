import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";
import { MarkdownBody } from "@/features/news/MarkdownBody";
import type { NewsPost } from "@/types/models";

export function NewsArticleView({ post }: { post: NewsPost }) {
  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to="/news"
        className="inline-flex items-center gap-1.5 text-caption font-semibold text-forest-800 hover:text-forest-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All news
      </Link>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Badge variant="outline">Sample update</Badge>
        <p className="text-caption text-ink-600">{formatDate(post.publishedAt)}</p>
      </div>
      <h1 className="mt-3 text-display-lg text-ink-900">{post.title}</h1>
      <p className="mt-3 text-body-lg text-ink-600">{post.excerpt}</p>
      <div
        aria-hidden="true"
        className="mt-6 aspect-[16/8] rounded-feature bg-gradient-to-br from-forest-700 via-gold-300 to-ivory-100"
      />
      <div className="mt-8">
        <MarkdownBody body={post.body} />
      </div>
    </article>
  );
}
