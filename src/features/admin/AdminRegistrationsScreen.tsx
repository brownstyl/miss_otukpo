import { useDeferredValue, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/toastContext";
import { RegistrationDetailModal } from "@/features/admin/RegistrationDetailModal";
import { RegistrationTable } from "@/features/admin/RegistrationTable";
import { DrawPanel } from "@/features/admin/DrawPanel";
import { registrationStatusLabel } from "@/features/admin/registrationStatus";
import { useAdminRegistrations } from "@/features/admin/useAdminRegistrations";
import type { AdminRegistrationRow } from "@/types/views";
import type { RegistrationStatus } from "@/types/models";

const statusOptions = Object.entries(registrationStatusLabel) as Array<
  [RegistrationStatus, string]
>;

export function AdminRegistrationsScreen({ actorId }: { actorId: string }) {
  const { edition, rows, loading, pending, error, reload, exit } =
    useAdminRegistrations(actorId);
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<RegistrationStatus | "all">("all");
  const [selected, setSelected] = useState<AdminRegistrationRow | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "all" && row.registration.status !== status) return false;
      if (!term) return true;
      return (
        (row.profile?.displayName ?? "").toLowerCase().includes(term) ||
        (row.user?.email ?? "").toLowerCase().includes(term) ||
        (row.profile?.location ?? "").toLowerCase().includes(term)
      );
    });
  }, [deferredQuery, rows, status]);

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

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Registrations"
        description={`Search and manage entries for ${edition.name}. Withdrawals and disqualifications are logged with a reason.`}
        actions={<Badge variant="gold">{rows.length} registrations</Badge>}
      />

      {error ? (
        <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <Input
          label="Search registrations"
          placeholder="Name, email or location"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          containerClassName="w-full lg:max-w-sm"
        />
        <Select
          label="Status filter"
          value={status}
          onChange={(event) => setStatus(event.target.value as RegistrationStatus | "all")}
          containerClassName="w-full lg:max-w-xs"
        >
          <option value="all">All statuses</option>
          {statusOptions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>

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

      <DrawPanel actorId={actorId} rows={rows} onDrawn={reload} />

      <RegistrationDetailModal
        row={selected}
        open={detailOpen}
        pending={pending}
        onClose={() => setDetailOpen(false)}
        onExit={handleExit}
      />
    </div>
  );
}
