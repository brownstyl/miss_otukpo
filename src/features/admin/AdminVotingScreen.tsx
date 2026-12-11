import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { StatCard } from "@/components/ui/StatCard";
import { VoteBar } from "@/components/ui/VoteBar";
import { useToast } from "@/components/ui/toastContext";
import { InvalidateVoteModal } from "@/features/admin/InvalidateVoteModal";
import { ThresholdPanel } from "@/features/admin/ThresholdPanel";
import { VoteTable } from "@/features/admin/VoteTable";
import { WinnerPanel } from "@/features/admin/WinnerPanel";
import { useAdminVoting } from "@/features/admin/useAdminVoting";
import { VoteIntegrityPanel } from "@/features/admin/VoteIntegrityPanel";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { formatNumber } from "@/lib/format";
import type { AdminVoteRow } from "@/types/views";

export function AdminVotingScreen({ actorId }: { actorId: string }) {
  const voting = useAdminVoting(actorId);
  const { toast } = useToast();
  const [selectedVote, setSelectedVote] = useState<AdminVoteRow | null>(null);
  const [invalidateOpen, setInvalidateOpen] = useState(false);

  if (voting.loading) return <PageSkeleton cards={4} />;
  if (voting.error && !voting.edition) {
    return <ErrorState description={voting.error} onRetry={voting.reload} />;
  }
  if (!voting.edition || !voting.stats) {
    return (
      <EmptyState
        title="No current edition"
        description="Open an edition before using the voting control."
      />
    );
  }
  const edition = voting.edition;
  const stats = voting.stats;

  const maxVotes = Math.max(1, ...voting.leaderboard.map((row) => row.votes));

  const handleInvalidate = async (voteId: string, reason: string): Promise<boolean> => {
    const ok = await voting.invalidate(voteId, reason);
    if (ok) {
      toast({
        title: "Vote marked invalid",
        description: "Counts and the leaderboard were recalculated.",
        variant: "success",
      });
    } else {
      toast({ title: "Could not invalidate the vote", variant: "error" });
    }
    return ok;
  };

  const handleConfirm = async (): Promise<boolean> => {
    const ok = await voting.confirmVoteThreshold();
    toast({
      title: ok ? "Threshold confirmed" : "Could not confirm the threshold",
      variant: ok ? "success" : "error",
    });
    return ok;
  };

  const handleResolve = async (input: Parameters<typeof voting.resolve>[0]): Promise<boolean> => {
    const ok = await voting.resolve(input);
    toast({
      title: ok ? "No-qualifier resolution saved" : "Could not resolve the no-qualifier state",
      variant: ok ? "success" : "error",
    });
    return ok;
  };

  const handleAnnounce = async (contestantId?: string, reason?: string): Promise<boolean> => {
    const ok = await voting.announce(contestantId, reason);
    toast({
      title: ok ? "Winner announced" : "Could not announce the winner",
      description: ok ? "The winner was added to the Hall of Fame." : undefined,
      variant: ok ? "success" : "error",
    });
    return ok;
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Voting control"
        description={`Valid votes, invalidation, threshold, no-qualifier resolution, and winner for ${edition.name}.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <EditionStatusBadge status={edition.status} />
            <Badge variant="outline">{formatNumber(voting.votes.length)} vote records</Badge>
          </div>
        }
      />

      {voting.error ? (
        <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-danger">
          {voting.error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Valid votes" value={formatNumber(stats.votesCast)} />
        <StatCard label="Invalid votes" value={formatNumber(stats.invalidVotes)} />
        <StatCard label="Unique voters" value={formatNumber(stats.uniqueVoters)} />
        <StatCard label="Finalists" value={formatNumber(stats.finalists)} />
      </div>

      <section aria-label="Voting analysis" className="mt-6 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
                Contestant standings
              </p>
              <h2 className="mt-1 text-heading-md text-ink-900">Leaderboard</h2>
              <p className="mt-1 text-caption text-ink-600">
                Valid votes only. The threshold is {formatNumber(edition.minimumVotes)}.
              </p>
            </div>
            <Badge variant="outline">{formatNumber(voting.leaderboard.length)} finalists</Badge>
          </div>
          {voting.leaderboard.length === 0 ? (
            <p className="mt-5 rounded-control bg-ivory-100 p-4 text-caption text-ink-600">
              No eligible finalists have votes to display.
            </p>
          ) : (
            <ol className="mt-5 flex flex-col gap-4">
              {voting.leaderboard.map((row) => (
                <li key={row.contestantId} className="rounded-control border border-line bg-ivory-50 p-3">
                  <VoteBar
                    label={`#${row.rank} ${row.displayName}`}
                    votes={row.votes}
                    maxVotes={maxVotes}
                    threshold={edition.minimumVotes}
                  />
                </li>
              ))}
            </ol>
          )}
        </Card>
        <VoteIntegrityPanel validVotes={stats.votesCast} invalidVotes={stats.invalidVotes} />
      </section>

      <div className="mt-6">
        <h2 className="text-heading-md text-ink-900">Vote records</h2>
        <p className="mt-1 text-caption text-ink-600">
          Append-only. Invalidation keeps the record and phone hash; no edit or delete action exists.
        </p>
        <div className="mt-3">
          <VoteTable
            rows={voting.votes}
            onSelect={(row) => {
              setSelectedVote(row);
              setInvalidateOpen(true);
            }}
          />
        </div>
      </div>

      <div className="mt-6">
        <ThresholdPanel
          edition={edition}
          threshold={voting.threshold}
          names={voting.names}
          confirmed={voting.thresholdConfirmed}
          pending={voting.pending}
          onConfirm={handleConfirm}
          onResolve={handleResolve}
        />
      </div>

      <div className="mt-6">
        <WinnerPanel
          edition={edition}
          confirmed={voting.thresholdConfirmed}
          winner={voting.winner}
          preview={voting.winnerPreview}
          names={voting.names}
          leaderboard={voting.leaderboard}
          pending={voting.pending}
          onAnnounce={handleAnnounce}
        />
      </div>

      <InvalidateVoteModal
        row={selectedVote}
        open={invalidateOpen}
        pending={voting.pending}
        onClose={() => setInvalidateOpen(false)}
        onInvalidate={handleInvalidate}
      />
    </div>
  );
}
