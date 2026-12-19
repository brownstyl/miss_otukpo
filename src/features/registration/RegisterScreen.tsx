import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { useToast } from "@/components/ui/toastContext";
import { useRegisterFlow } from "@/features/registration/useRegisterFlow";
import { nowIso } from "@/lib/dates";
import { formatDateTime, formatNaira } from "@/lib/format";

interface PaymentPanelProps {
  amountMinor: number;
  pending: boolean;
  error: string | null;
  onPay: () => void;
}

function refundPolicyLabel(policy: string): string {
  if (policy === "full_refund") return "Full mock refund";
  if (policy === "partial_refund") return "Partial mock refund";
  return "No refund";
}

export function RegisterScreen({
  userId,
  renderPaymentPanel,
}: {
  userId: string;
  renderPaymentPanel: (props: PaymentPanelProps) => ReactNode;
}) {
  const flow = useRegisterFlow(userId);
  const navigate = useNavigate();
  const { toast } = useToast();

  if (flow.loading) return <PageSkeleton cards={2} />;
  if (flow.error && !flow.edition) {
    return (
      <Container className="py-10">
        <ErrorState description={flow.error} onRetry={flow.reload} />
      </Container>
    );
  }
  if (!flow.edition) {
    return (
      <Container className="py-10">
        <EmptyState
          title="No current edition"
          description="Registration opens when the organiser launches a season."
        />
      </Container>
    );
  }
  const edition = flow.edition;
  const profile = flow.profile;
  const registration = flow.registration;
  if (!profile) {
    return (
      <Container className="py-10">
        <ErrorState description="Your contestant profile could not be found." onRetry={flow.reload} />
      </Container>
    );
  }

  const now = nowIso();
  const registrationOpen =
    edition.status === "registration_open" &&
    Date.parse(now) >= Date.parse(edition.registrationOpensAt) &&
    Date.parse(now) < Date.parse(edition.registrationClosesAt);

  const handlePay = async () => {
    const paid = await flow.pay();
    if (!paid) return;
    toast({
      title: "Demo payment complete",
      description: "Your registration is now registered and awaiting the draw.",
      variant: "success",
    });
    navigate("/me");
  };

  return (
    <Container className="max-w-4xl py-4">
      <PageHeader
        eyebrow="Join the edition"
        title={edition.name}
        description="Review the fee, complete the mock payment, then track your status from your dashboard."
      />

      {!profile.isPublished ? (
        <Card className="mt-6">
          <h2 className="text-heading-md text-ink-900">Publish your profile first</h2>
          <p className="mt-1 text-body text-ink-600">
            A contestant must have a published profile before registering for an edition.
          </p>
          <Link to="/me/profile" className={buttonVariants({ variant: "accent", className: "mt-4" })}>
            Build my profile
          </Link>
        </Card>
      ) : registration && registration.status !== "draft" ? (
        <Card className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-heading-md text-ink-900">You are already registered</h2>
            <Badge variant="green">{registration.status.replace(/_/g, " ")}</Badge>
          </div>
          <p className="mt-1 text-body text-ink-600">
            Your entry for {edition.name} is on file. Track the draw and your status from the
            dashboard.
          </p>
          <Link to="/me" className={buttonVariants({ variant: "accent", className: "mt-4" })}>
            Go to dashboard
          </Link>
        </Card>
      ) : registration?.status === "draft" && registrationOpen ? (
        <div className="mt-6 flex flex-col gap-4">
          <Card variant="muted">
            <p className="text-body font-semibold text-ink-900">Registration saved</p>
            <p className="mt-1 text-caption text-ink-600">
              Complete the mock payment to move your entry to registered.
            </p>
          </Card>
          {renderPaymentPanel({
            amountMinor: edition.registrationFeeMinor,
            pending: flow.pending,
            error: flow.error,
            onPay: () => void handlePay(),
          })}
        </div>
      ) : !registrationOpen ? (
        <Card className="mt-6">
          <h2 className="text-heading-md text-ink-900">Registration is closed</h2>
          <p className="mt-1 text-body text-ink-600">
            Registration for {edition.name} closed on {formatDateTime(edition.registrationClosesAt)}.
          </p>
          <Link to="/edition" className={buttonVariants({ variant: "outline", className: "mt-4" })}>
            View the edition
          </Link>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <Card>
            <h2 className="text-heading-md text-ink-900">Review your entry</h2>
            <dl className="mt-4 space-y-2">
              <div className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-caption text-ink-600">Edition</dt>
                <dd className="text-body font-semibold text-ink-900">{edition.name}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-caption text-ink-600">Registration fee</dt>
                <dd className="text-body font-semibold text-ink-900">
                  {formatNaira(edition.registrationFeeMinor)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line py-2">
                <dt className="text-caption text-ink-600">If not selected</dt>
                <dd className="text-body text-ink-900">Full mock refund</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-caption text-ink-600">If dropped at threshold</dt>
                <dd className="text-body text-ink-900">
                  {refundPolicyLabel(edition.thresholdDropRefundPolicy)}
                </dd>
              </div>
            </dl>
            {flow.error ? (
              <p role="alert" className="mt-3 text-caption font-medium text-danger-ink">
                {flow.error}
              </p>
            ) : null}
            <Button type="button" className="mt-5 w-full" isLoading={flow.pending} onClick={() => void flow.start()}>
              Continue to payment
            </Button>
            <p className="mt-2 text-center text-caption text-ink-600">
              This creates a draft entry. Payment is simulated and clearly labelled.
            </p>
          </Card>
          <Card variant="muted">
            <h3 className="text-body font-semibold text-ink-900">What happens next</h3>
            <ol className="mt-2 space-y-2 text-caption text-ink-600">
              <li>1. Pay the mock fee; your status becomes registered.</li>
              <li>2. Registration closes and the admin runs the seeded draw.</li>
              <li>3. Finalists campaign with a shareable voting link.</li>
              <li>4. Voting closes, the threshold is confirmed, and qualifying finalists proceed to the physical show.</li>
              <li>5. The physical show decides the winner; the admin appoints her to the Hall of Fame.</li>
            </ol>
          </Card>
        </div>
      )}
    </Container>
  );
}
