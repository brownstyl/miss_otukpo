import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { RefundNotice } from "@/features/payments/RefundNotice";
import { ContestantDashboardScreen } from "@/features/registration/ContestantDashboardScreen";

export function ContestantDashboardPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return (
    <ContestantDashboardScreen
      userId={user.id}
      userName={user.name}
      renderRefund={(refund) => <RefundNotice refund={refund} />}
    />
  );
}
