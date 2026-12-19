import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { ShareMenu } from "@/components/ui/ShareMenu";
import { VoteBar } from "@/components/ui/VoteBar";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { formatNumber } from "@/lib/format";
import type { ContestantProfile, Edition } from "@/types/models";
import type { LeaderboardRow } from "@/types/views";

export function FinalistShareCard({
  profile,
  edition,
  row,
  onRefresh,
}: {
  profile: ContestantProfile;
  edition: Edition;
  row: LeaderboardRow;
  onRefresh?: () => void;
}) {
  useEffect(() => {
    if (!onRefresh) return;
    const timer = window.setInterval(onRefresh, 30_000);
    return () => window.clearInterval(timer);
  }, [onRefresh]);

  const shareUrl = `${window.location.origin}/contestants/${profile.id}`;
  const gap = Math.max(0, edition.minimumVotes - row.votes);
  const maxVotes = Math.max(edition.minimumVotes, row.votes, 1);

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-heading-md text-ink-900">Your campaign</h2>
        <p className="text-caption font-semibold text-ink-600">Rank #{row.rank}</p>
      </div>
      <p className="mt-3 font-display text-4xl font-semibold tabular-nums text-ink-900">
        {formatNumber(row.votes)}
      </p>
      <p className="text-caption text-ink-600">valid votes</p>
      <VoteBar
        className="mt-4"
        label="Valid votes"
        votes={row.votes}
        maxVotes={maxVotes}
        threshold={edition.minimumVotes}
      />
      <p className="mt-2 text-caption text-ink-600">
        {gap === 0
          ? "You meet the current threshold."
          : `${formatNumber(gap)} more valid votes to reach the threshold.`}
      </p>

      <div className="mt-4 flex items-center gap-3 rounded-control bg-brand p-3 text-on-brand">
        <Avatar name={profile.displayName} gradient={profile.avatarGradient} src={profile.avatarUrl} size="sm" decorative />
        <div>
          <p className="font-display text-lg font-semibold">{profile.displayName}</p>
          <p className="text-caption text-on-brand/70">
            {edition.name} · Rank #{row.rank}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          to={`/contestants/${profile.id}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View public profile
        </Link>
      </div>
      <ShareMenu
        className="mt-4"
        url={shareUrl}
        message={`Back ${profile.displayName} for the physical show in ${edition.name}.`}
        label="Share your voting link"
      />
    </Card>
  );
}
