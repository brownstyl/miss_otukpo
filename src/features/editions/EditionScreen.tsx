import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Card } from "@/components/ui/Card";
import { Countdown } from "@/components/ui/Countdown";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { DrawCommitmentCard } from "@/features/editions/DrawCommitmentCard";
import { EditionRules } from "@/features/editions/EditionRules";
import { EditionTimeline } from "@/features/editions/EditionTimeline";
import { useCurrentEdition } from "@/features/editions/useCurrentEdition";
import { nextMilestone } from "@/lib/dates";
import { formatDateTime, formatNaira } from "@/lib/format";
import type { Edition } from "@/types/models";

function primaryAction(edition: Edition) {
  if (edition.status === "registration_open") {
    return { to: "/auth/signup", label: "Register to compete" };
  }
  if (edition.status === "voting_open") {
    return { to: "/contestants", label: "Vote now" };
  }
  if (edition.status === "completed" || edition.status === "voting_closed") {
    return { to: "/hall-of-fame", label: "View Hall of Fame" };
  }
  return { to: "/contestants", label: "Meet the contestants" };
}

export function EditionScreen() {
  const { edition, loading, error, reload } = useCurrentEdition();

  if (loading && !edition) return <PageSkeleton cards={3} />;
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
          title="No current edition yet"
          description="The organiser has not opened a season. Check the news page for announcements."
          action={
            <Link to="/news" className={buttonVariants({ variant: "outline" })}>
              Read the news
            </Link>
          }
        />
      </Container>
    );
  }

  const action = primaryAction(edition);
  const next = nextMilestone(edition);

  return (
    <Container>
      <PageHeader
        eyebrow="Current edition"
        title={edition.name}
        description="Dates, rules, the draw commitment, and how the season reaches contest night."
        actions={
          <Link to={action.to} className={buttonVariants({ variant: "accent" })}>
            {action.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-6 py-10 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-heading-md text-ink-900">Season at a glance</h2>
              <EditionStatusBadge status={edition.status} />
            </div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {([
                ["Registration opens", formatDateTime(edition.registrationOpensAt)],
                ["Registration closes", formatDateTime(edition.registrationClosesAt)],
                ["Voting opens", formatDateTime(edition.votingOpensAt)],
                ["Voting closes", formatDateTime(edition.votingClosesAt)],
                ["Contest night", formatDateTime(edition.contestDate)],
                ["Registration fee", formatNaira(edition.registrationFeeMinor)],
                ["Finalist target", `${edition.finalistTarget} finalists`],
                ["Minimum votes", `${edition.minimumVotes} valid votes`],
              ] as Array<[string, string]>).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-label font-semibold uppercase tracking-[0.08em] text-ink-400">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-body text-ink-900">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <h2 className="text-heading-md text-ink-900">Timeline</h2>
            <div className="mt-4">
              <EditionTimeline edition={edition} />
            </div>
          </Card>

          <EditionRules edition={edition} />
          <DrawCommitmentCard edition={edition} />
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <Card>
            <h2 className="text-heading-md text-ink-900">Next milestone</h2>
            <div className="mt-4">
              {next ? (
                <Countdown target={next.at} label={next.label} />
              ) : (
                <p className="text-body text-ink-600">Every milestone has passed.</p>
              )}
            </div>
          </Card>
          <Card>
            <h2 className="text-heading-md text-ink-900">How it works</h2>
            <ol className="mt-3 space-y-2 text-body text-ink-600">
              <li>1. Contestants register, build a profile, and pay the mock fee.</li>
              <li>2. Registration closes and a seeded draw picks the finalists.</li>
              <li>3. Verified phones vote once; invalid votes never count.</li>
              <li>4. Finalists below the threshold drop out and carry over.</li>
              <li>5. Online votes select who proceeds to the physical show.</li>
              <li>6. The physical show decides the winner; the admin appoints her to the Hall of Fame.</li>
            </ol>
          </Card>
        </aside>
      </div>
    </Container>
  );
}
