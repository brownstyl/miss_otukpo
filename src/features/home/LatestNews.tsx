import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { formatDate } from "@/lib/format";
import type { NewsPost } from "@/types/models";

export function LatestNews({ posts }: { posts: NewsPost[] }) {
  return (
    <section>
      <SectionHeading
        eyebrow="Newsroom"
        title="Latest updates"
        action={
          <Link to="/news" className={buttonVariants({ variant: "outline", size: "sm" })}>
            All news
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />
      {posts.length === 0 ? (
        <EmptyState className="mt-6" title="No updates yet" description="Announcements will appear here." />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/news/${post.slug}`}
              className="group flex gap-4 rounded-card border border-line bg-white p-4 shadow-soft transition hover:border-gold-500 hover:shadow-lift"
            >
              <div
                aria-hidden="true"
                className="h-24 w-24 shrink-0 rounded-control bg-gradient-to-br from-forest-700 via-gold-300 to-ivory-100"
              />
              <div className="min-w-0">
                <p className="text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
                  {formatDate(post.publishedAt)}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink-900">{post.title}</h3>
                <p className="mt-1 line-clamp-2 text-caption text-ink-600">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
