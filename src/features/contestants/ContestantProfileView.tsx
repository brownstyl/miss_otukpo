import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { ShareMenu } from "@/components/ui/ShareMenu";
import { VoteBar } from "@/components/ui/VoteBar";
import { formatNumber } from "@/lib/format";
import type { Edition } from "@/types/models";
import type { PublicContestant } from "@/types/views";
import { ContestantHero } from "./ContestantHero";
import { PhotoGallery } from "./PhotoGallery";

const statusLabels = {
  paid: "Registered",
  registered: "Registered",
  selected: "Finalist",
  finalist: "Finalist",
  winner: "Winner",
  withdrawn: "Withdrawn",
  disqualified: "Disqualified",
} as const;

export function ContestantProfileView({
  contestant,
  edition,
  votePanel,
}: {
  contestant: PublicContestant;
  edition: Edition;
  votePanel?: ReactNode;
}) {
  const { profile, registration, validVotes, rank } = contestant;
  const isOut = registration.status === "withdrawn" || registration.status === "disqualified";
  const statusLabel =
    statusLabels[registration.status as keyof typeof statusLabels] ?? "Contestant";
  const shareUrl = `${window.location.origin}/contestants/${contestant.contestantId}`;
  const maxVotes = Math.max(edition.minimumVotes, validVotes, 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
      <div className="flex flex-col gap-6">
        <ContestantHero profile={profile} registration={registration} />

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-heading-md text-ink-900">Photos</h2>
            <Badge variant="outline">Sample placeholders</Badge>
          </div>
          <div className="mt-4">
            <PhotoGallery name={profile.displayName} photos={profile.photoPlaceholders} />
          </div>
        </Card>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-heading-md text-ink-900">Standing</h2>
            <Badge variant={isOut ? "danger" : "green"}>{statusLabel}</Badge>
          </div>
          <p className="mt-3 font-display text-4xl font-semibold tabular-nums text-ink-900">
            {formatNumber(validVotes)}
          </p>
          <p className="text-caption text-ink-600">
            valid votes{rank ? ` · rank #${rank}` : ""}
          </p>
          <VoteBar
            className="mt-4"
            label="Valid votes"
            votes={validVotes}
            maxVotes={maxVotes}
            threshold={edition.minimumVotes}
          />
          <p className="mt-2 text-caption text-ink-600">
            {validVotes >= edition.minimumVotes
              ? "Meets the current threshold."
              : `${formatNumber(edition.minimumVotes - validVotes)} more valid votes to meet the threshold.`}
          </p>
        </Card>

        {votePanel ? (
          <div>
            <h2 className="mb-2 text-heading-md text-ink-900">Vote</h2>
            {votePanel}
          </div>
        ) : isOut ? (
          <Card variant="muted">
            <p className="text-body font-semibold text-ink-900">No vote panel</p>
            <p className="mt-1 text-body text-ink-600">
              This contestant is no longer in this edition, so voting is closed for her.
            </p>
          </Card>
        ) : null}

        <Card>
          <div className="rounded-control bg-brand p-4 text-on-brand">
            <p className="text-label font-semibold uppercase tracking-[0.12em] text-gold-300">
              {edition.name}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={profile.displayName} gradient={profile.avatarGradient} src={profile.avatarUrl} size="sm" decorative />
              <div>
                <p className="font-display text-lg font-semibold">{profile.displayName}</p>
                <p className="text-caption text-on-brand/70">Back her for the physical show</p>
              </div>
            </div>
          </div>
          <ShareMenu
            className="mt-4"
            url={shareUrl}
            message={`Back ${profile.displayName} for the physical show in ${edition.name}.`}
          />
        </Card>
      </aside>
    </div>
  );
}
