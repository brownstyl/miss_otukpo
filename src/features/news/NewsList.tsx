import { Newspaper } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { NewsCard } from "@/features/news/NewsCard";
import type { NewsPost } from "@/types/models";

export function NewsList({ posts }: { posts: NewsPost[] }) {
  if (posts.length === 0) {
    return (
      <EmptyState
        icon={<Newspaper className="h-6 w-6" aria-hidden="true" />}
        title="No updates yet"
        description="Published announcements will appear here. Check back soon."
        action={
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Back home
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <NewsCard key={post.id} post={post} />
      ))}
    </div>
  );
}
