import {
  LayoutDashboard,
  LogOut,
  Newspaper,
  ScrollText,
  Settings,
  Users,
  Vote,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/edition", label: "Edition settings", icon: Settings, end: false },
  { to: "/admin/registrations", label: "Registrations", icon: Users, end: false },
  { to: "/admin/voting", label: "Voting", icon: Vote, end: false },
  { to: "/admin/content", label: "Content", icon: Newspaper, end: false },
  { to: "/admin/audit", label: "Audit log", icon: ScrollText, end: false },
];

function LinkList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold transition-colors",
              isActive
                ? "bg-forest-900 text-ivory-50"
                : "text-ink-600 hover:bg-forest-100 hover:text-forest-900",
            )
          }
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </div>
  );
}

export function AdminSidebar({
  adminName,
  onSignOut,
}: {
  adminName?: string;
  onSignOut?: () => void | Promise<void>;
}) {
  return (
    <>
      <details className="md:hidden">
        <summary className="cursor-pointer rounded-control border border-line bg-white px-3 py-2 text-sm font-semibold text-ink-900">
          Admin menu
        </summary>
        <div className="mt-2">
          <LinkList />
        </div>
      </details>

      <aside className="hidden md:block md:sticky md:top-24">
        <div className="rounded-card border border-line bg-white p-3 shadow-soft">
          <div className="px-2 pb-3">
            <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
              Admin area
            </p>
            <p className="mt-1 text-body font-semibold text-ink-900">
              {adminName ?? "Sample Admin"}
            </p>
            <Badge variant="gold" className="mt-2">
              Sample data
            </Badge>
          </div>
          <LinkList />
          {onSignOut ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="mt-3 flex w-full items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold text-ink-600 hover:bg-ivory-100 hover:text-ink-900"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          ) : null}
        </div>
      </aside>
    </>
  );
}
