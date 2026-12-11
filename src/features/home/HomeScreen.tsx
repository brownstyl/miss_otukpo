import { Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { FeaturedContestants } from "@/features/home/FeaturedContestants";
import { HomeHero } from "@/features/home/HomeHero";
import { HomePoll } from "@/features/home/HomePoll";
import { LatestNews } from "@/features/home/LatestNews";
import { useHomeData } from "@/features/home/useHomeData";

export function HomeScreen() {
  const {
    edition,
    featured,
    news,
    founder,
    loading,
    error,
    standingsError,
    reload,
  } = useHomeData();

  if (loading) return <PageSkeleton cards={4} />;
  if (error) {
    return (
      <Container className="py-10">
        <ErrorState description={error} onRetry={reload} />
      </Container>
    );
  }
  if (!edition) {
    return (
      <Container className="py-16">
        <EmptyState
          title="The next edition is being prepared"
          description="Edition dates, contestants, and voting will appear here once the organiser opens the season."
          action={
            <Link to="/news" className={buttonVariants({ variant: "outline" })}>
              Read the latest news
            </Link>
          }
        />
      </Container>
    );
  }

  return (
    <>
      <HomeHero edition={edition} badge={<EditionStatusBadge status={edition.status} />} />
      <Container className="space-y-14 py-14 sm:space-y-16 sm:py-20">
        {standingsError ? (
          <p role="status" className="rounded-control border border-warning/30 bg-warning/5 p-3 text-caption text-warning">
            Live standings could not refresh. Showing the last loaded data; another refresh will be
            attempted shortly.
          </p>
        ) : null}
        <FeaturedContestants rows={featured} />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <LatestNews posts={news} />
          <div className="flex flex-col gap-4">
            <Card>
              <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
                The founder
              </p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar
                  name={founder?.name ?? "[Founder name]"}
                  gradient="forest-ivory"
                  initialsOverride={!founder || founder.isPlaceholder ? "FO" : undefined}
                  decorative
                />
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink-900">
                    {founder?.name ?? "[Founder name]"}
                  </h2>
                  <p className="text-caption text-ink-600">
                    {founder?.title ?? "[Founder title], Miss Otukpo"}
                  </p>
                </div>
              </div>
              <p className="mt-3 line-clamp-3 text-body text-ink-600">
                {founder?.bio ?? "The founder story will be supplied by the organiser."}
              </p>
              <Link
                to="/founder"
                className="mt-3 inline-flex text-caption font-semibold text-forest-800 hover:text-forest-900"
              >
                Read the founder story
              </Link>
            </Card>

            <Card variant="feature">
              <Crown className="h-6 w-6 text-gold-300" aria-hidden="true" />
              <h2 className="mt-3 font-display text-xl font-semibold">Hall of Fame</h2>
              <p className="mt-2 text-body text-ivory-50/75">
                Past winners and the history of the crown, year by year.
              </p>
              <Link
                to="/hall-of-fame"
                className="mt-3 inline-flex text-caption font-semibold text-gold-300 hover:text-gold-500"
              >
                See the winners
              </Link>
            </Card>

            <HomePoll editionId={edition.id} options={featured} />
          </div>
        </div>
      </Container>
    </>
  );
}
