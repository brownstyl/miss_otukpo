import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SignupSchema, type SignupFormValues } from "@/features/auth/schemas";
import { safeNext } from "@/features/auth/redirect";
import { useAuth } from "@/features/auth/useAuth";

export function SignupScreen() {
  const { signup, pending, role, isHydrated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next");
  const form = useForm<SignupFormValues>({ resolver: zodResolver(SignupSchema) });
  const { formState } = form;

  if (!isHydrated) return <PageSkeleton cards={2} />;
  if (role === "contestant") return <Navigate to={safeNext(next, "/me")} replace />;
  if (role === "admin") return <Navigate to="/admin" replace />;

  const loginHref = next ? `/auth/login?next=${encodeURIComponent(next)}` : "/auth/login";

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await signup({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      navigate(safeNext(next, "/me"), { replace: true });
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "Could not create the account.",
      });
    }
  });

  return (
    <Container className="max-w-xl py-10 sm:py-14">
      <PageHeader
        eyebrow="Contestant account"
        title="Create your account"
        description="Create a mock account, build your profile, then pay the demo registration fee."
      />
      <Card className="mt-6">
        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Input
            label="Full name"
            autoComplete="name"
            error={formState.errors.name?.message}
            {...form.register("name")}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={formState.errors.email?.message}
            {...form.register("email")}
          />
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            hint="Stored as a salted hash plus the last four digits only."
            error={formState.errors.phone?.message}
            {...form.register("phone")}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            error={formState.errors.password?.message}
            {...form.register("password")}
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            error={formState.errors.confirmPassword?.message}
            {...form.register("confirmPassword")}
          />
          {formState.errors.root?.message ? (
            <p role="alert" className="text-caption font-medium text-danger">
              {formState.errors.root.message}
            </p>
          ) : null}
          <Button type="submit" isLoading={pending}>
            Create account
          </Button>
        </form>
        <p className="mt-4 text-caption text-ink-600">
          Already have an account?{" "}
          <Link to={loginHref} className="font-semibold text-forest-800 underline">
            Log in
          </Link>
          .
        </p>
      </Card>
    </Container>
  );
}
