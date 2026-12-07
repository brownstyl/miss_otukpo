import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoginSchema, type LoginFormValues } from "@/features/auth/schemas";
import { safeNext } from "@/features/auth/redirect";
import { useAuth } from "@/features/auth/useAuth";

export function LoginScreen() {
  const { login, pending, role, isHydrated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next");
  const form = useForm<LoginFormValues>({ resolver: zodResolver(LoginSchema) });
  const { formState } = form;

  if (!isHydrated) return <PageSkeleton cards={2} />;
  if (role === "contestant") return <Navigate to={safeNext(next, "/me")} replace />;
  if (role === "admin") return <Navigate to="/admin" replace />;

  const signupHref = next ? `/auth/signup?next=${encodeURIComponent(next)}` : "/auth/signup";

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const user = await login(values);
      navigate(safeNext(next, user.role === "admin" ? "/admin" : "/me"), { replace: true });
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "Email or password is incorrect.",
      });
    }
  });

  return (
    <Container className="max-w-xl py-10 sm:py-14">
      <PageHeader
        eyebrow="Account"
        title="Log in"
        description="Use the demo credentials below to enter the contestant area or the admin area."
      />
      <Card className="mt-6">
        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={formState.errors.email?.message}
            {...form.register("email")}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            error={formState.errors.password?.message}
            {...form.register("password")}
          />
          {formState.errors.root?.message ? (
            <p role="alert" className="text-caption font-medium text-danger">
              {formState.errors.root.message}
            </p>
          ) : null}
          <Button type="submit" isLoading={pending}>
            Log in
          </Button>
        </form>
        <p className="mt-4 text-caption text-ink-600">
          New here?{" "}
          <Link to={signupHref} className="font-semibold text-forest-800 underline">
            Create a contestant account
          </Link>
          .
        </p>
      </Card>

      <Card variant="muted" className="mt-4">
        <p className="text-label font-semibold uppercase tracking-[0.1em] text-forest-800">
          Demo credentials
        </p>
        <ul className="mt-2 space-y-1 text-caption text-ink-600">
          <li>
            Admin: <span className="font-mono text-ink-900">admin@example.com</span> /{" "}
            <span className="font-mono text-ink-900">Demo1234!</span>
          </li>
          <li>
            Contestant: <span className="font-mono text-ink-900">contestant@example.com</span> /{" "}
            <span className="font-mono text-ink-900">Demo1234!</span>
          </li>
          <li>
            Not selected + refund:{" "}
            <span className="font-mono text-ink-900">contestant11@example.com</span> /{" "}
            <span className="font-mono text-ink-900">Demo1234!</span>
          </li>
          <li>
            Dropped + refund (Results snapshot):{" "}
            <span className="font-mono text-ink-900">contestant9@example.com</span> /{" "}
            <span className="font-mono text-ink-900">Demo1234!</span>
          </li>
        </ul>
      </Card>
    </Container>
  );
}
