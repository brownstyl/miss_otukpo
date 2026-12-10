import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

export function RouteErrorPage() {
  return (
    <Container className="py-20 sm:py-28">
      <div role="alert" className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-6 text-label font-semibold uppercase tracking-[0.14em] text-forest-800">
          Page error
        </p>
        <h1 className="mt-2 text-display-lg">Something went wrong.</h1>
        <p className="mt-3 text-body-lg text-ink-600">
          The page could not be loaded. You can try again or return home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={() => window.location.reload()}>
            Reload page
          </Button>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-control border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 transition-colors hover:border-gold-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-600 focus-visible:ring-offset-2"
          >
            Back home
          </Link>
        </div>
      </div>
    </Container>
  );
}
