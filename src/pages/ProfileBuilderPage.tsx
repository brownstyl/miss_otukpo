import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { ProfileBuilderScreen } from "@/features/contestants/ProfileBuilderScreen";

export function ProfileBuilderPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return <ProfileBuilderScreen userId={user.id} />;
}
