import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { HallOfFameView } from "@/features/hall-of-fame/HallOfFameView";
import { useHallOfFame } from "@/features/hall-of-fame/useHallOfFame";

export function HallOfFameScreen() {
  const { entries, loading, error, reload } = useHallOfFame();

  if (loading) return <PageSkeleton cards={2} />;
  if (error) {
    return (
      <Container className="py-10">
        <ErrorState description={error} onRetry={reload} />
      </Container>
    );
  }

  return (
    <Container>
      <PageHeader
        eyebrow="History of the crown"
        title="Hall of Fame"
        description="Every winner of Miss Otukpo, appointed to the Hall of Fame after the physical show, with the valid-vote snapshot recorded at appointment."      />
      <div className="py-10">
        <HallOfFameView entries={entries} />
      </div>
    </Container>
  );
}
