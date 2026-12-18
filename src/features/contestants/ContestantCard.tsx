import { ArrowUpRight, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/format";
import type { PublicContestant } from "@/types/views";

export function ContestantCard({ contestant }: { contestant: PublicContestant }) {
  const { profile, validVotes, rank, isTrending } = contestant;

  return (
    <Link
      to={`/contestants/${contestant.contestantId}`}
      className="group flex flex-col rounded-card border border-line bg-white p-5 shadow-soft transition hover:border-gold-500 hover:shadow-lift focus-visible:border-gold-500"
    >
      <div className="flex items-start justify-between gap-3">
        <Avatar name={profile.displayName} gradient={profile.avatarGradient} src={profile.avatarUrl} size="lg" decorative />
        {isTrending ? (
          <Badge variant="gold">
            <Flame className="h-3 w-3" aria-hidden="true" />
            Trending
          </Badge>
        ) : rank ? (
          <Badge variant="outline">#{rank}</Badge>
        ) : null}
      </div>
      <h2 className="mt-4 font-display text-xl font-semibold text-ink-900">
        {profile.displayName}
      </h2>
      <p className="mt-1 text-caption text-ink-600">
        {profile.age} · {profile.location}
      </p>
      <p className="mt-2 line-clamp-2 text-body text-ink-600">{profile.bio}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <p className="text-caption font-semibold text-ink-900">
          {formatNumber(validVotes)} <span className="font-normal text-ink-600">valid votes</span>
        </p>
        <span className="inline-flex items-center gap-1 text-caption font-semibold text-accent group-hover:text-accent-strong">
          View profile
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
