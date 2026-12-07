import { LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/cn";

const links = [
  { to: "/me", label: "Dashboard", end: true },
  { to: "/me/profile", label: "My profile", end: false },
  { to: "/me/register", label: "Join edition", end: false },
];

interface AccountNavProps {
  onSignOut?: () => void | Promise<void>;
}

export function AccountNav({ onSignOut }: AccountNavProps) {
  return (
    <nav
      aria-label="Contestant account"
      className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white p-2 shadow-soft"
    >
      <div className="flex flex-wrap gap-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                "rounded-control px-3 py-2 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-forest-900 text-ivory-50"
                  : "text-ink-600 hover:bg-forest-100 hover:text-forest-900",
              )
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      {onSignOut ? (
        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex items-center gap-1.5 rounded-control px-3 py-2 text-sm font-semibold text-ink-600 transition-colors hover:bg-ivory-100 hover:text-ink-900"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      ) : null}
    </nav>
  );
}
