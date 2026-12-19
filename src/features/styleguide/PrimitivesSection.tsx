import { Avatar } from "@/components/ui/Avatar";
import { Countdown } from "@/components/ui/Countdown";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { ErrorState } from "@/components/ui/ErrorState";
import { ShareMenu } from "@/components/ui/ShareMenu";
import { StatCard } from "@/components/ui/StatCard";
import { VoteBar } from "@/components/ui/VoteBar";
import type { EditionStatus } from "@/types/models";

const statuses: EditionStatus[] = [
  "draft",
  "registration_open",
  "registration_closed",
  "voting_open",
  "voting_closed",
  "completed",
  "voided",
];

/** A horizon relative to load so the sample countdown is always counting down. */
function countdownTarget(): string {
  return new Date(Date.now() + 6 * 86_400_000).toISOString();
}

export function PrimitivesSection() {
  const target = countdownTarget();

  return (
    <div className="space-y-12">
      <section aria-labelledby="primitives-identity">
        <h2 id="primitives-identity" className="text-display-lg">
          Identity and status
        </h2>
        <p className="mt-2 max-w-2xl text-body text-content-muted">
          Avatar renders the deterministic portrait with an initials fallback; status badges cover
          every edition phase.
        </p>
        <div className="mt-6 grid gap-5 rounded-card border border-line bg-white p-6 md:grid-cols-2">
          <div className="flex flex-wrap items-end gap-4">
            <Avatar name="Ada Sample" gradient="jade-gold" size="sm" />
            <Avatar name="Blessing Demo" gradient="forest-sand" />
            <Avatar name="Chioma Placeholder" gradient="gold-forest" size="lg" />
            <Avatar name="Founder placeholder" gradient="forest-ivory" initialsOverride="FO" />
          </div>
          <div className="flex flex-wrap items-start gap-2">
            {statuses.map((status) => (
              <EditionStatusBadge key={status} status={status} />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="primitives-metrics">
        <h2 id="primitives-metrics" className="text-display-lg">
          Countdown, vote bar, stats
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-card border border-line bg-white p-6">
            <Countdown target={target} label="Next milestone" />
          </div>
          <div className="rounded-card border border-line bg-forest-950 p-6 text-on-brand">
            <Countdown target={target} label="On dark surfaces" tone="dark" compact />
          </div>
          <div className="flex flex-col gap-5 rounded-card border border-line bg-white p-6">
            <VoteBar label="With threshold" votes={42} maxVotes={100} threshold={20} />
            <VoteBar label="Without threshold" votes={12} maxVotes={100} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Valid votes" value="1,200" caption="Invalid votes excluded" />
            <StatCard label="Finalists" value="10" caption="Awaiting threshold" />
          </div>
        </div>
      </section>

      <section aria-labelledby="primitives-sharing">
        <h2 id="primitives-sharing" className="text-display-lg">
          Share menu
        </h2>
        <div className="mt-6 rounded-card border border-line bg-white p-6">
          <ShareMenu
            url="https://example.com/contestants/cst_001"
            message="Back Ada Sample for the physical show in Miss Otukpo 2027."
            label="Share a contestant"
          />
        </div>
      </section>

      <section aria-labelledby="primitives-error">
        <h2 id="primitives-error" className="text-display-lg">
          Error state
        </h2>
        <div className="mt-6">
          <ErrorState
            title="Could not load this page"
            description="The sample data request failed. The page keeps its last good data."
            onRetry={() => undefined}
          />
        </div>
      </section>
    </div>
  );
}
