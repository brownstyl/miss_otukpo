import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { AdminRegistrationsScreen } from "@/features/admin/AdminRegistrationsScreen";

export function AdminRegistrationsPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return <AdminRegistrationsScreen actorId={user.id} />;
}
