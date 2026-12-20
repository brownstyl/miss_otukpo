import { Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";

const footerLinks = [
  { label: "Current edition", to: "/edition" },
  { label: "Contestants", to: "/contestants" },
  { label: "Hall of Fame", to: "/hall-of-fame" },
  { label: "Founder", to: "/founder" },
  { label: "News", to: "/news" },
  { label: "Style guide", to: "/dev/styleguide" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-brand text-on-brand">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-800 text-gold-500">
                <Crown className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-display text-lg font-semibold tracking-[0.08em]">MISS OTUKPO</p>
            </div>
            <p className="mt-4 max-w-md text-body text-on-brand/75">
              The online home of the Miss Otukpo pageant: editions, contestants, voting,
              winners, and updates from Otukpo.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-500/10 px-3 py-1.5 text-label font-semibold uppercase tracking-[0.1em] text-gold-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-300" aria-hidden="true" />
              Prototype: sample data
            </p>
            <p className="mt-3 text-caption text-on-brand/60">
              Placeholder footage — not for publication.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {footerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="inline-flex min-h-11 items-center text-on-brand/80 transition-colors hover:text-gold-300"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-on-brand/15 pt-6 text-caption text-on-brand/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Miss Otukpo. Prototype build.</p>
          <p>Otukpo, Benue State, Nigeria · WAT</p>
        </div>
      </Container>
    </footer>
  );
}
