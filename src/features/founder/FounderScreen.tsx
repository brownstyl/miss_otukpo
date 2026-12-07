import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { FounderView } from "@/features/founder/FounderView";
import { useFounder } from "@/features/founder/useFounder";

export function FounderScreen() {
  const { founder, loading, error, reload } = useFounder();

  if (loading && !founder) return <PageSkeleton cards={2} />;
  if (error) {
    return (
      <Container className="py-10">
        <ErrorState description={error} onRetry={reload} />
      </Container>
    );
  }
  if (!founder) {
    return (
      <Container className="py-10">
        <ErrorState description="The founder profile is unavailable." onRetry={reload} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        eyebrow="Behind the crown"
        title="The founder"
        description="The story behind Miss Otukpo. The demo uses placeholder text until the organiser supplies the real biography."
      />
      <div className="py-10">
        <FounderView founder={founder} />
      </div>
    </Container>
  );
}
