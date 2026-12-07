import { Navigate, Outlet, useLocation } from "react-router-dom";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { AdminForbidden } from "@/features/admin/AdminForbidden";
import { useAuthStore } from "@/store/authStore";

export function RequireContestant() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const role = useAuthStore((state) => state.role);
  const location = useLocation();

  if (!isHydrated) return <PageSkeleton cards={2} />;
  if (role === "admin") return <Navigate to="/admin" replace />;
  if (role !== "contestant") {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/auth/login?next=${next}`} replace />;
  }
  return <Outlet />;
}

export function RequireAdmin() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const role = useAuthStore((state) => state.role);

  if (!isHydrated) return <PageSkeleton cards={2} />;
  if (role !== "admin") return <AdminForbidden />;
  return <Outlet />;
}
