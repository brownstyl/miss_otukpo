import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { useAuth } from "@/features/auth/useAuth";
import { MockPaymentPanel } from "@/features/payments/MockPaymentPanel";
import { RegisterScreen } from "@/features/registration/RegisterScreen";

export function RegisterPage() {
  const { user, isHydrated } = useAuth();

  if (!isHydrated || !user) return <PageSkeleton cards={2} />;
  return (
    <RegisterScreen
      userId={user.id}
      renderPaymentPanel={(props) => <MockPaymentPanel {...props} />}
    />
  );
}
