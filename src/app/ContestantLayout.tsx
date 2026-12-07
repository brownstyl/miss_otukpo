import { Outlet, useNavigate } from "react-router-dom";
import { AccountNav } from "@/components/layout/AccountNav";
import { Container } from "@/components/layout/Container";
import { useAuth } from "@/features/auth/useAuth";

export function ContestantLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Container className="py-6">
      <AccountNav onSignOut={handleSignOut} />
      <div className="mt-6">
        <Outlet />
      </div>
    </Container>
  );
}
