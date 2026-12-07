import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { AdminContentScreen } from "@/features/admin/AdminContentScreen";

export function AdminContentPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return <AdminContentScreen actorId={user.id} />;
}
