import type { ReactNode } from "react";
import { ArrowRight, Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { HeroSlideshow } from "@/components/ui/HeroSlideshow";
import { Countdown } from "@/components/ui/Countdown";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { HeroVideoBackdrop } from "@/features/home/HeroVideoBackdrop";
import {
  HERO_POSTER_SRC,
  HERO_SLIDE_SECONDS,
  HERO_SLIDES,
  HERO_TRANSITION_MS,
} from "@/features/home/heroSlides";
import { formatNaira } from "@/lib/format";
import { nextMilestone } from "@/lib/dates";
import type { Edition } from "@/types/models";

export function HomeHero({ edition, badge }: { edition: Edition; badge?: ReactNode }) {
  const next = nextMilestone(edition);
  const votingOpen = edition.status === "voting_open";

  return (
    <section className="relative isolate min-h-svh overflow-hidden bg-forest-950 text-on-brand">
      {/*
        Media chain: slide playlist → poster → stage reel. The reel outputs are
        git-ignored, so a fresh clone has none: the poster paints first and the
        stage reel renders if both files are absent. Motion/save-data visitors
        get the poster only.
      */}
      <HeroSlideshow
        slides={HERO_SLIDES}
        posterSrc={HERO_POSTER_SRC}
        slideMs={HERO_SLIDE_SECONDS * 1000}
        transitionMs={HERO_TRANSITION_MS}
        fallback={<HeroVideoBackdrop />}
      />

      <div className="relative mx-auto w-full max-w-container px-4 py-10 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              {badge}
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-500/10 px-3 py-1.5 text-label font-semibold uppercase tracking-[0.12em] text-gold-300 backdrop-blur">
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                {edition.name}
              </span>
            </div>
            <h1 className="mt-6 max-w-3xl text-balance text-display-xl font-semibold drop-shadow-[0_2px_24px_rgba(5,25,19,0.65)]">
              Meet the contestants.{" "}
              <em className="font-display font-medium italic text-shimmer motion-reduce:text-gold-300">
                Follow the season.
              </em>{" "}
              Send her to the show.
            </h1>
            <p className="mt-5 max-w-xl text-body-lg text-on-brand/80">
              One home for {edition.name}: the finalists, the road to the physical show, the rules,
              and contest night. Online votes select who competes at the show; the winner is
              decided at the physical show.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contestants" className={buttonVariants({ variant: "accent", size: "lg" })}>
                Meet the contestants
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={votingOpen ? "/contestants" : "/edition"}
                className="inline-flex items-center justify-center rounded-control border border-on-brand/30 bg-forest-950/30 px-6 py-3 text-body-lg font-semibold text-on-brand backdrop-blur transition-colors hover:border-gold-300 hover:text-gold-300"
              >
                {votingOpen ? "Vote now" : "How it works"}
              </Link>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-4 border-t border-on-brand/15 pt-6 sm:grid-cols-3">
              {([
                ["Registration fee", formatNaira(edition.registrationFeeMinor)],
                ["Finalists", `${edition.finalistTarget}`],
                ["Minimum votes", `${edition.minimumVotes}`],
              ] as Array<[string, string]>).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-caption text-on-brand/60">{label}</dt>
                  <dd className="font-display text-xl font-semibold text-gold-300">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-feature border border-gold-300/25 bg-forest-950/60 p-6 shadow-lift backdrop-blur-md sm:p-8">
            {next ? (
              <Countdown target={next.at} label={`Next: ${next.label}`} tone="dark" />
            ) : (
              <p className="text-body text-on-brand/80">
                The next milestone will be announced here.
              </p>
            )}
            <p className="mt-5 text-caption text-on-brand/60">
              Prototype build · sample data · mock payments and OTP.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
