import type { ReactNode } from "react";
import { ArrowRight, Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { Countdown } from "@/components/ui/Countdown";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { formatNaira } from "@/lib/format";
import { nextMilestone } from "@/lib/dates";
import type { Edition } from "@/types/models";

export function HomeHero({ edition, badge }: { edition: Edition; badge?: ReactNode }) {
  const next = nextMilestone(edition);
  const votingOpen = edition.status === "voting_open";

  return (
    <section className="relative overflow-hidden bg-forest-900 text-ivory-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-500/20 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-container px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              {badge}
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-500/10 px-3 py-1.5 text-label font-semibold uppercase tracking-[0.12em] text-gold-300">
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                {edition.name}
              </span>
            </div>
            <h1 className="mt-6 max-w-3xl text-balance text-display-xl font-semibold">
              Meet the contestants. Follow the season. Vote for the crown.
            </h1>
            <p className="mt-5 max-w-xl text-body-lg text-ivory-50/80">
              One home for {edition.name}: the finalists, the live vote, the rules, and the road to
              contest night.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contestants" className={buttonVariants({ variant: "accent", size: "lg" })}>
                Meet the contestants
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={votingOpen ? "/contestants" : "/edition"}
                className="inline-flex items-center justify-center rounded-control border border-ivory-50/30 px-6 py-3 text-body-lg font-semibold text-ivory-50 transition-colors hover:border-gold-300 hover:text-gold-300"
              >
                {votingOpen ? "Vote now" : "How it works"}
              </Link>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-4 border-t border-ivory-50/15 pt-6 sm:grid-cols-3">
              {([
                ["Registration fee", formatNaira(edition.registrationFeeMinor)],
                ["Finalists", `${edition.finalistTarget}`],
                ["Minimum votes", `${edition.minimumVotes}`],
              ] as Array<[string, string]>).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-caption text-ivory-50/60">{label}</dt>
                  <dd className="font-display text-xl font-semibold text-gold-300">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-feature border border-gold-300/25 bg-forest-800/70 p-6 shadow-lift backdrop-blur sm:p-8">
            {next ? (
              <Countdown target={next.at} label={`Next: ${next.label}`} tone="dark" />
            ) : (
              <p className="text-body text-ivory-50/80">
                The next milestone will be announced here.
              </p>
            )}
            <p className="mt-5 text-caption text-ivory-50/60">
              Prototype build · sample data · mock payments and OTP.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
