import { Link, useLocation } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";

const routeInfo: Array<{ prefix: string; title: string; phase: string }> = [
  { prefix: "/contestants/", title: "Contestant profile", phase: "Phase 3" },
  { prefix: "/contestants", title: "Contestants", phase: "Phase 3" },
  { prefix: "/edition", title: "Current edition", phase: "Phase 3" },
  { prefix: "/hall-of-fame", title: "Hall of Fame", phase: "Phase 3" },
  { prefix: "/founder", title: "Founder", phase: "Phase 3" },
  { prefix: "/news/", title: "News article", phase: "Phase 3" },
  { prefix: "/news", title: "News and updates", phase: "Phase 3" },
  { prefix: "/auth", title: "Account access", phase: "Phase 4" },
  { prefix: "/me", title: "Contestant area", phase: "Phase 4" },
  { prefix: "/admin", title: "Admin area", phase: "Phase 5" },
];

export function ComingSoonPage() {
  const { pathname } = useLocation();
  const info =
    routeInfo.find((route) => pathname.startsWith(route.prefix)) ?? {
      title: "Miss Otukpo",
      phase: "A later phase",
    };

  return (
    <Container>
      <PageHeader
        eyebrow="Scaffolded route"
        title={info.title}
        description={`This page is part of the Miss Otukpo route foundation. It arrives in ${info.phase}.`}
      />
      <div className="mt-10 rounded-feature border border-dashed border-line bg-white p-8 sm:p-12">
        <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
          Phase 1 stub
        </p>
        <h2 className="mt-3 text-display-lg">Nothing to see here yet — by design.</h2>
        <p className="mt-3 max-w-2xl text-body-lg text-ink-600">
          The shell, navigation, tokens, and UI primitives are ready. This route will be built in{" "}
          {info.phase} following the Phase 0 contract.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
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
            Open the style guide
          </Link>
        </div>
      </div>
    </Container>
  );
}
