import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { AdminEditionScreen } from "@/features/admin/AdminEditionScreen";

export function AdminEditionPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return <AdminEditionScreen actorId={user.id} />;
}
