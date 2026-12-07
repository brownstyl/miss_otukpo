import { ArrowRight, Crown, Layers, Palette, Route } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";

const foundations = [
  {
    icon: Palette,
    title: "Design tokens",
    body: "Forest green, celebration gold, warm ivory, Fraunces and Manrope — applied through Tailwind.",
    to: "/dev/styleguide",
    link: "Open style guide",
  },
  {
    icon: Route,
    title: "Route foundation",
    body: "Public, contestant, and admin paths are scaffolded and ready for their phase.",
    to: "/contestants",
    link: "See a route stub",
  },
  {
    icon: Layers,
    title: "UI primitives",
    body: "Button, Card, Input, Modal, Badge, Tabs, Skeleton, Toast, and EmptyState.",
    to: "/dev/styleguide",
    link: "Inspect components",
  },
];

export function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-forest-900 text-ivory-50">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold-500/20 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-28">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-500/10 px-3 py-1.5 text-label font-semibold uppercase tracking-[0.14em] text-gold-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-300" aria-hidden="true" />
              Phase 1 · Foundation
            </p>
            <h1 className="mt-6 max-w-3xl text-balance text-display-xl font-semibold">
              A new home for Miss Otukpo.
            </h1>
            <p className="mt-5 max-w-xl text-body-lg text-ivory-50/80">
              The pageant&rsquo;s editions, contestants, voting, winners, and updates will live
              here. Phase 1 establishes the design system, routing, layout, and reusable UI.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/dev/styleguide"
                className="inline-flex items-center gap-2 rounded-control bg-gold-500 px-6 py-3 text-body font-semibold text-ink-900 transition-colors hover:bg-gold-300"
              >
                View the style guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contestants"
                className="inline-flex items-center gap-2 rounded-control border border-ivory-50/25 px-6 py-3 text-body font-semibold text-ivory-50 transition-colors hover:border-gold-300 hover:text-gold-300"
              >
                Contestants
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-ivory-50/15 pt-6">
              {([
                ["1", "phase complete"],
                ["9", "UI primitives"],
                ["3", "user areas"],
              ] as const).map(([value, label]) => (
                <div key={label} className="flex flex-col">
                  <dt className="order-2 text-caption text-ivory-50/60">{label}</dt>
                  <dd className="font-display text-2xl font-semibold text-gold-300">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative rounded-feature border border-gold-300/25 bg-forest-800/70 p-7 shadow-lift backdrop-blur sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 text-forest-900">
                <Crown className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-label font-semibold uppercase tracking-[0.12em] text-gold-300">
                  Prototype build
                </p>
                <p className="font-display text-xl font-semibold">Miss Otukpo 2027</p>
              </div>
            </div>
            <p className="mt-5 text-body text-ivory-50/75">
              This is the clickable foundation for the business demo. Sample data, mock payments,
              and simulated OTP arrive in later phases.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ivory-50/80">
              {[
                "Tailwind tokens and type scale",
                "Header, footer, and mobile menu",
                "Accessible UI primitives",
                "Style guide at /dev/styleguide",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <Container className="py-14 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-label font-semibold uppercase tracking-[0.14em] text-forest-800">
              What Phase 1 delivers
            </p>
            <h2 className="mt-2 text-display-lg">The foundation is in place.</h2>
          </div>
          <p className="max-w-md text-body text-ink-600">
            Public pages, contestant tools, and the admin area arrive in Phases 3–5. This phase is
            about the system underneath them.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {foundations.map(({ icon: Icon, title, body, to, link }) => (
            <article key={title} className="rounded-card border border-line bg-white p-6 shadow-soft">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-100 text-forest-900">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-heading-md">{title}</h3>
              <p className="mt-2 text-body text-ink-600">{body}</p>
              <Link
                to={to}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-forest-700"
              >
                {link}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </>
  );
}
