import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { FinalistShareCard } from "@/features/registration/FinalistShareCard";
import { StatusTracker } from "@/features/registration/StatusTracker";
import { useContestantDashboard } from "@/features/registration/useContestantDashboard";
import { formatNaira } from "@/lib/format";
import type { Refund } from "@/types/models";

export function ContestantDashboardScreen({
  userId,
  userName,
  renderRefund,
}: {
  userId: string;
  userName: string;
  renderRefund?: (refund: Refund) => ReactNode;
}) {
  const {
    edition,
    profile,
    registration,
    refund,
    leaderboardRow,
    carriedOverEdition,
    loading,
    error,
    reload,
    refreshLeaderboard,
  } = useContestantDashboard(userId);

  if (loading) return <PageSkeleton cards={2} />;
  if (error) {
    return (
      <Container className="py-10">
        <ErrorState description={error} onRetry={reload} />
      </Container>
    );
  }
  if (!edition) {
    return (
      <Container className="py-10">
        <EmptyState
          title="No current edition"
          description="Your dashboard will show your season once the organiser opens an edition."
        />
      </Container>
    );
  }
  if (!profile) {
    return (
      <Container className="py-10">
        <EmptyState
          title="Profile missing"
          description="Your contestant profile could not be found. Contact the organiser or create a new account."
        />
      </Container>
    );
  }

  const needsProfileWork = !profile.isPublished || !profile.bio || !profile.aboutMe;

  return (
    <div className="max-w-5xl">
      <PageHeader
        eyebrow="Contestant dashboard"
        title={`Welcome, ${userName}`}
        description={`Your place in ${edition.name}: status, profile, payment, and campaign tools.`}
      />

      <div className="grid gap-6 py-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="flex flex-col gap-4">
          <StatusTracker
            registration={registration}
            edition={edition}
            refund={refund}
            carriedOverEdition={carriedOverEdition}
          />

          {registration?.status === "finalist" && leaderboardRow ? (
            <FinalistShareCard
              profile={profile}
              edition={edition}
              row={leaderboardRow}
              onRefresh={() => void refreshLeaderboard()}
            />
          ) : null}

          {refund ? (
            renderRefund?.(refund) ?? (
              <Card variant="muted">
                <p className="text-body font-semibold text-ink-900">Refund</p>
                <p className="mt-1 text-body text-ink-600">
                  {formatNaira(refund.amountMinor)} · {refund.status} · {refund.reason.replace(/_/g, " ")}
                </p>
              </Card>
            )
          ) : null}

          {needsProfileWork ? (
            <Card>
              <h2 className="text-heading-md text-ink-900">Finish your profile</h2>
              <p className="mt-1 text-body text-ink-600">
                A complete, published profile is required before you can register for an edition.
              </p>
              <Link to="/me/profile" className={buttonVariants({ variant: "accent", className: "mt-4" })}>
                Open profile builder
              </Link>
            </Card>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <Avatar name={profile.displayName} gradient={profile.avatarGradient} src={profile.avatarUrl} decorative />
              <div>
                <p className="font-display text-lg font-semibold text-ink-900">
                  {profile.displayName}
                </p>
                <Badge variant={profile.isPublished ? "success" : "warning"} className="mt-1">
                  {profile.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>
            </div>
            <p className="mt-3 text-caption text-ink-600">
              {profile.age} · {profile.location}
            </p>
            <Link to="/me/profile" className={buttonVariants({ variant: "outline", size: "sm", className: "mt-4 w-full" })}>
              Edit profile
            </Link>
          </Card>

          <Card>
            <h2 className="text-heading-md text-ink-900">Quick links</h2>
            <div className="mt-3 flex flex-col gap-2">
              {!registration || registration.status === "draft" ? (
                <Link to="/me/register" className={buttonVariants({ variant: "accent", size: "sm" })}>
                  Join the edition
                </Link>
              ) : null}
              {registration?.status === "winner" ? (
                <Link to="/hall-of-fame" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Hall of Fame
                </Link>
              ) : null}
              {registration?.status === "finalist" || registration?.status === "winner" ? (
                <Link
                  to={`/contestants/${profile.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View public profile
                </Link>
              ) : null}
              <Link to="/edition" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Edition rules
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
