import { useDeferredValue, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useToast } from "@/components/ui/toastContext";
import { RegistrationDetailModal } from "@/features/admin/RegistrationDetailModal";
import { RegistrationFilterControls } from "@/features/admin/RegistrationFilterControls";
import { RegistrationTable } from "@/features/admin/RegistrationTable";
import { DrawPanel } from "@/features/admin/DrawPanel";
import { filterAdminRegistrations } from "@/features/admin/registrationFilters";
import { useAdminRegistrations } from "@/features/admin/useAdminRegistrations";
import type { AdminRegistrationRow } from "@/types/views";
import type { PaymentStatus, RefundStatus, RegistrationStatus } from "@/types/models";

export function AdminRegistrationsScreen({ actorId }: { actorId: string }) {
  const {
    edition,
    editions,
    editionId,
    setEditionId,
    rows,
    loading,
    pending,
    error,
    reload,
    exit,
    induct,
  } =
    useAdminRegistrations(actorId);
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RegistrationStatus | "all">("all");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "none" | "all">("all");
  const [refundStatus, setRefundStatus] = useState<RefundStatus | "none" | "all">("all");
  const [selected, setSelected] = useState<AdminRegistrationRow | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    return filterAdminRegistrations(rows, {
      query: deferredQuery,
      status,
      paymentStatus,
      refundStatus,
    });
  }, [deferredQuery, paymentStatus, refundStatus, rows, status]);

  if (loading) return <PageSkeleton cards={4} />;
  if (error && rows.length === 0) {
    return <ErrorState description={error} onRetry={reload} />;
  }
  if (!edition) {
    return (
      <EmptyState
        title="No current edition"
        description="Open an edition before managing registrations."
      />
    );
  }

  const handleExit = async (
    exitStatus: "withdrawn" | "disqualified",
    reason: string,
  ): Promise<boolean> => {
    if (!selected) return false;
    const ok = await exit(selected.registration.id, exitStatus, reason);
    if (ok) {
      toast({
        title: `Registration ${exitStatus}`,
        description: "The action was logged. Refund policy remains pending.",
        variant: "success",
      });
    } else {
      toast({
        title: "Could not update the registration",
        description: "Check the reason and try again.",
        variant: "error",
      });
    }
    return ok;
  };

  const handleInduct = async (contestantId: string): Promise<boolean> => {
    const ok = await induct(contestantId);
    if (ok) {
      toast({
        title: "Moved to the Hall of Fame",
        description: "The winner, edition, and audit trail were updated.",
        variant: "success",
      });
    } else {
      toast({
        title: "Could not move the contestant to the Hall of Fame",
        variant: "error",
      });
    }
    return ok;
  };

  const hasWinner = rows.some((row) => row.registration.status === "winner");

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Registrations"
        description={`Search and manage entries for ${edition.name}. Withdrawals and disqualifications are logged with a reason.`}
        actions={<Badge variant="gold">{rows.length} registrations</Badge>}
      />

      {error ? (
        <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-danger-ink">
          {error}
        </p>
      ) : null}

      <RegistrationFilterControls
        editions={editions}
        editionId={editionId}
        onEditionChange={setEditionId}
        query={query}
        onQueryChange={setQuery}
        status={status}
        onStatusChange={setStatus}
        paymentStatus={paymentStatus}
        onPaymentChange={setPaymentStatus}
        refundStatus={refundStatus}
        onRefundChange={setRefundStatus}
      />

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState
            title="No registrations match"
            description="Try another search or clear the status filter."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setPaymentStatus("all");
                  setRefundStatus("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <RegistrationTable
            rows={filtered}
            onSelect={(row) => {
              setSelected(row);
              setDetailOpen(true);
            }}
          />
        )}
      </div>

      <DrawPanel actorId={actorId} editionId={edition.id} rows={rows} onDrawn={reload} />

      <RegistrationDetailModal
        row={selected}
        open={detailOpen}
        pending={pending}
        onClose={() => setDetailOpen(false)}
        onExit={handleExit}
        onInduct={handleInduct}
        hasWinner={hasWinner}
      />
    </div>
  );
}
