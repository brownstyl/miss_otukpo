import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { AdminVotingScreen } from "@/features/admin/AdminVotingScreen";

export function AdminVotingPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return <AdminVotingScreen actorId={user.id} />;
}
