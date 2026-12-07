import { Crown, Menu, X } from "lucide-react";
import { useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { Container } from "@/components/layout/Container";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/lib/cn";

const links = [
  { label: "Home", to: "/", end: true },
  { label: "Edition", to: "/edition" },
  { label: "Contestants", to: "/contestants" },
  { label: "Hall of Fame", to: "/hall-of-fame" },
  { label: "Founder", to: "/founder" },
  { label: "News", to: "/news" },
];

function navClass(isActive: boolean) {
  return cn(
    "relative rounded-full px-3 py-2 text-sm font-semibold transition-colors",
    isActive ? "text-forest-900" : "text-ink-600 hover:text-forest-900",
    isActive &&
      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold-500",
  );
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const isOpen = useUiStore((state) => state.isMobileNavOpen);
  const toggle = useUiStore((state) => state.toggleMobileNav);
  const close = useUiStore((state) => state.closeMobileNav);
  const role = useAuthStore((state) => state.role);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const accountTo = role === "contestant" ? "/me" : role === "admin" ? "/admin" : "/auth/login";
  const accountLabel = role === "contestant" ? "My account" : role === "admin" ? "Admin" : "Log in";

  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory-50/90 backdrop-blur">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-forest-900"
            aria-label="Miss Otukpo home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-900 text-gold-500">
              <Crown className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold tracking-[0.08em] sm:text-xl">
              MISS OTUKPO
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => navClass(isActive)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {isHydrated ? (
              <Link
                to={accountTo}
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-900 sm:inline-flex"
              >
                {accountLabel}
              </Link>
            ) : null}
            <Link
              to="/contestants"
              className={buttonVariants({ variant: "accent", size: "sm", className: "max-sm:hidden" })}
            >
              Vote now
            </Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line bg-white text-ink-900 lg:hidden"
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={toggle}
            >
              {isOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {isOpen ? (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-ivory-50 shadow-soft lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={close}
                className={({ isActive }) =>
                  cn(
                    "rounded-control px-3 py-2.5 text-sm font-semibold",
                    isActive ? "bg-forest-100 text-forest-900" : "text-ink-600 hover:bg-ivory-100",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/contestants"
              onClick={close}
              className={buttonVariants({ variant: "accent", className: "mt-2 w-full" })}
            >
              Vote now
            </Link>
            {isHydrated ? (
              <Link
                to={accountTo}
                onClick={close}
                className="rounded-control px-3 py-2.5 text-sm font-semibold text-forest-800 hover:bg-forest-100"
              >
                {accountLabel}
              </Link>
            ) : null}
          </Container>
        </nav>
      ) : null}
    </header>
  );
}
