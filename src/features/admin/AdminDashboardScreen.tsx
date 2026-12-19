import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { StatCard } from "@/components/ui/StatCard";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { RevenueSummaryPanel } from "@/features/admin/RevenueSummaryPanel";
import { VoteIntegrityPanel } from "@/features/admin/VoteIntegrityPanel";
import { VoteStandingsChart } from "@/features/admin/VoteStandingsChart";
import { useAdminDashboard } from "@/features/admin/useAdminDashboard";
import { formatNaira, formatNumber } from "@/lib/format";

export function AdminDashboardScreen() {
  const { edition, stats, leaderboard, drawRun, overrideCount, loading, error, reload } =
    useAdminDashboard();

  if (loading) return <PageSkeleton cards={4} />;
  if (error) return <ErrorState description={error} onRetry={reload} />;
  if (!edition || !stats) {
    return (
      <EmptyState
        title="No current edition"
        description="Create or activate an edition before using the admin dashboard."
      />
    );
  }

  const drawPending = edition.status === "registration_closed" && !drawRun;

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Dashboard"
        description={`Health of ${edition.name}. This is the sample-data prototype; no real money moves.`}
        actions={<Badge variant="gold">Admin · sample data</Badge>}
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <EditionStatusBadge status={edition.status} />
        <Badge variant="outline">Draw overrides: {overrideCount} / 1</Badge>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Paid registrations" value={formatNumber(stats.paidRegistrations)} />
        <StatCard label="Mock revenue" value={formatNaira(stats.mockRevenueMinor)} />
        <StatCard label="Finalists" value={formatNumber(stats.finalists)} />
        <StatCard label="Valid votes" value={formatNumber(stats.votesCast)} caption={`${formatNumber(stats.invalidVotes)} invalid`} />
        <StatCard label="Unique voters" value={formatNumber(stats.uniqueVoters)} />
        <StatCard label="Days to next milestone" value={formatNumber(stats.daysToNextMilestone)} />
        <StatCard label="Draw" value={drawRun ? "Run" : "Not run"} />
      </div>

      <section aria-label="Vote standings" className="mt-6">
        <VoteStandingsChart rows={leaderboard} threshold={edition.minimumVotes} />
      </section>

      <section aria-label="Edition analysis" className="mt-4 grid gap-4 lg:grid-cols-2">
        <VoteIntegrityPanel validVotes={stats.votesCast} invalidVotes={stats.invalidVotes} />
        <RevenueSummaryPanel
          revenueMinor={stats.mockRevenueMinor}
          refundedMinor={stats.mockRefundedMinor}
        />
      </section>

      {drawPending ? (
        <Card variant="muted" className="mt-6">
          <p className="text-body font-semibold text-ink-900">The draw is pending</p>
          <p className="mt-1 text-body text-ink-600">
            Registration has closed. Review eligible registrations and run the seeded draw.
          </p>
          <Link
            to="/admin/registrations"
            className={buttonVariants({ variant: "accent", className: "mt-4" })}
          >
            Open registrations
          </Link>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { to: "/admin/registrations", title: "Registrations", body: "Search, inspect, withdraw, disqualify, run the draw, and appoint the winner to the Hall of Fame." },
          { to: "/admin/voting", title: "Voting control", body: "Valid counts, vote invalidation, and threshold qualification." },
          { to: "/admin/edition", title: "Edition settings", body: "Dates, fee, finalist target, threshold, and draw commitment." },
          { to: "/admin/audit", title: "Audit log", body: "Read-only trail of draw, vote, threshold, and winner appointment actions." },
        ].map((item) => (
          <Card key={item.to}>
            <h2 className="text-heading-md text-ink-900">{item.title}</h2>
            <p className="mt-1 text-body text-ink-600">{item.body}</p>
            <Link
              to={item.to}
              className="mt-3 inline-flex text-caption font-semibold text-accent hover:text-accent-strong"
            >
              Open
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
