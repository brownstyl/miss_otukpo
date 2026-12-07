import { Link } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonVariants } from "@/components/ui/buttonVariants";

export function AdminForbidden() {
  return (
    <Container className="py-16">
      <EmptyState
        title="Admin access required"
        description="Sign in with the demo admin account to open the admin area. Demo credentials: admin@example.com / Demo1234!"
        action={
          <Link to="/auth/login?next=%2Fadmin" className={buttonVariants({ variant: "accent" })}>
            Log in as admin
          </Link>
        }
      />
    </Container>
  );
}
