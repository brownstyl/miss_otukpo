import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { NewsArticleView } from "@/features/news/NewsArticleView";
import { useNewsArticle } from "@/features/news/useNewsArticle";

export function NewsArticleScreen({ slug }: { slug: string | undefined }) {
  const { article, notFound, loading, error, reload } = useNewsArticle(slug);

  if (loading) return <PageSkeleton cards={1} />;
  if (error) {
    return (
      <Container className="py-10">
        <ErrorState description={error} onRetry={reload} />
      </Container>
    );
  }
  if (notFound || !article) {
    return (
      <Container className="py-10">
        <EmptyState
          title="Article not found"
          description="This update may have been unpublished, or the link may be old."
          action={
            <Link to="/news" className={buttonVariants({ variant: "outline" })}>
              Back to news
            </Link>
          }
        />
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <NewsArticleView post={article} />
    </Container>
  );
}
