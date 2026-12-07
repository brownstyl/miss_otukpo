import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { NewsList } from "@/features/news/NewsList";
import { useNewsList } from "@/features/news/useNewsList";

export function NewsScreen() {
  const { news, loading, error, reload } = useNewsList();

  if (loading) return <PageSkeleton cards={3} />;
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
        eyebrow="Newsroom"
        title="News and updates"
        description="Published announcements from the Miss Otukpo team, newest first."
      />
      <div className="py-10">
        <NewsList posts={news} />
      </div>
    </Container>
  );
}
