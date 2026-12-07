import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { ContestantGallery } from "@/features/contestants/ContestantGallery";
import { usePublicContestants } from "@/features/contestants/usePublicContestants";
import { useCurrentEdition } from "@/features/editions/useCurrentEdition";

export function ContestantsScreen() {
  const {
    edition,
    loading: editionLoading,
    error: editionError,
    reload: reloadEdition,
  } = useCurrentEdition();
  const { contestants, loading, error, reload } = usePublicContestants(edition?.id ?? null);

  if (editionLoading || loading) return <PageSkeleton cards={8} />;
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
        <EmptyState
          title="No current edition"
          description="Contestants appear once the organiser opens a season."
        />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        eyebrow="Meet the contestants"
        title="The finalists"
        description={`Meet the women competing in ${edition.name}. Search by name or location, or filter to the finalists and the trending contestant.`}
      />
      <div className="py-10">
        <ContestantGallery contestants={contestants} />
      </div>
    </Container>
  );
}
