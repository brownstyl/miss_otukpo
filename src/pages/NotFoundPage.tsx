import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";

export function NotFoundPage() {
  return (
    <Container className="py-20 sm:py-28">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-500/15 text-gold-600">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-6 text-label font-semibold uppercase tracking-[0.14em] text-forest-800">
          404
        </p>
        <h1 className="mt-2 text-display-lg">This page is not on the programme.</h1>
        <p className="mt-3 text-body-lg text-ink-600">
          The link may be old, or the page belongs to a later phase of the prototype.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center rounded-control bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition-colors hover:bg-forest-800"
          >
            Back home
          </Link>
          <Link
            to="/dev/styleguide"
            className="inline-flex items-center rounded-control border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 transition-colors hover:border-gold-500"
          >
            Style guide
          </Link>
        </div>
      </div>
    </Container>
  );
}
