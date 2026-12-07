import { Outlet, useNavigate } from "react-router-dom";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { Container } from "@/components/layout/Container";
import { useAuth } from "@/features/auth/useAuth";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Container className="py-6">
      <div className="grid gap-6 md:grid-cols-[15rem_1fr] md:items-start">
        <AdminSidebar adminName={user?.name} onSignOut={handleSignOut} />
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </Container>
  );
}
