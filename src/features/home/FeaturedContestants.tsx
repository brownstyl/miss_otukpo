import { ArrowRight, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { VoteBar } from "@/components/ui/VoteBar";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { SectionHeading } from "@/components/layout/SectionHeading";
import type { LeaderboardRow } from "@/types/views";

export function FeaturedContestants({ rows }: { rows: LeaderboardRow[] }) {
  const maxVotes = Math.max(1, ...rows.map((row) => row.votes));

  return (
    <section>
      <SectionHeading
        eyebrow="Current standings"
        title="Featured finalists"
        description="The finalists leading the public vote. Vote counts exclude invalid votes."
        action={
          <Link to="/contestants" className={buttonVariants({ variant: "outline", size: "sm" })}>
            All contestants
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />
      {rows.length === 0 ? (
        <EmptyState
          className="mt-6"
          title="Finalists will appear after the draw"
          description="Once registration closes and the admin runs the draw, the finalists appear here."
        />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map((row) => (
            <Link
              key={row.contestantId}
              to={`/contestants/${row.contestantId}`}
              className="group flex flex-col rounded-card border border-line bg-white p-5 shadow-soft transition hover:border-gold-500 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-2">
                <Avatar name={row.displayName} gradient={row.avatarGradient} src={row.avatarUrl} decorative />
                {row.isTrending ? (
                  <Badge variant="gold">
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    Trending
                  </Badge>
                ) : (
                  <Badge variant="outline">#{row.rank}</Badge>
                )}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">
                {row.displayName}
              </h3>
              <VoteBar className="mt-2" votes={row.votes} maxVotes={maxVotes} />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
