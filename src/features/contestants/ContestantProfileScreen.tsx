import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { ContestantProfileView } from "@/features/contestants/ContestantProfileView";
import { usePublicContestant } from "@/features/contestants/usePublicContestant";
import { useCurrentEdition } from "@/features/editions/useCurrentEdition";
import type { Edition } from "@/types/models";
import type { PublicContestant } from "@/types/views";

export function ContestantProfileScreen({
  contestantId,
  renderVotePanel,
}: {
  contestantId: string | undefined;
  renderVotePanel: (
    edition: Edition,
    contestant: PublicContestant,
    onVoted: () => void,
  ) => ReactNode;
}) {
  const {
    edition,
    loading: editionLoading,
    error: editionError,
    reload: reloadEdition,
  } = useCurrentEdition();
  const { contestant, loading, error, refreshError, reload } = usePublicContestant(
    edition?.id ?? null,
    contestantId,
  );

  if (editionLoading || loading) return <PageSkeleton cards={3} />;
  if (editionError || error) {
    return (
      <Container className="py-10">
        <ErrorState
          description={editionError ?? error ?? undefined}
          onRetry={() => (editionError ? void reloadEdition() : void reload())}
        />
      </Container>
    );
  }
  if (!edition) {
    return (
      <Container className="py-10">
        <EmptyState title="No current edition" description="This profile is not part of an open season." />
      </Container>
    );
  }
  if (!contestant) {
    return (
      <Container className="py-10">
        <EmptyState
          title="Contestant not found"
          description="This profile may have been removed, or the link may be old."
          action={
            <Link to="/contestants" className={buttonVariants({ variant: "outline" })}>
              Browse contestants
            </Link>
          }
        />
      </Container>
    );
  }

  const isOut =
    contestant.registration.status === "withdrawn" ||
    contestant.registration.status === "disqualified";

  return (
    <Container className="py-8 sm:py-10">
      <Link
        to="/contestants"
        className="mb-5 inline-flex items-center gap-1.5 text-caption font-semibold text-accent hover:text-accent-strong"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All contestants
      </Link>
      <ContestantProfileView
        contestant={contestant}
        edition={edition}
        votePanel={isOut ? undefined : renderVotePanel(edition, contestant, reload)}
      />
      {refreshError ? (
        <p role="status" className="mt-4 rounded-control border border-warning/30 bg-warning/5 p-3 text-caption text-warning-ink">
          Live standings could not refresh. Showing the last loaded data; another refresh will be
          attempted shortly.
        </p>
      ) : null}
    </Container>
  );
}
