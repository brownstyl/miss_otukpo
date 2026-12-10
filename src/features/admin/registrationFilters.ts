import { registrationStatusLabel } from "@/features/admin/registrationStatus";
import type { AdminRegistrationRow } from "@/types/views";
import type { PaymentStatus, RefundStatus, RegistrationStatus } from "@/types/models";

export const statusOptions = Object.entries(registrationStatusLabel) as Array<
  [RegistrationStatus, string]
>;

export interface AdminRegistrationFilters {
  query: string;
  status: RegistrationStatus | "all";
  paymentStatus: PaymentStatus | "none" | "all";
  refundStatus: RefundStatus | "none" | "all";
}

export function filterAdminRegistrations(
  rows: AdminRegistrationRow[],
  filters: AdminRegistrationFilters,
): AdminRegistrationRow[] {
  const term = filters.query.trim().toLowerCase();
  return rows.filter((row) => {
    if (filters.status !== "all" && row.registration.status !== filters.status) return false;
    if (
      filters.paymentStatus !== "all" &&
      (row.payment?.status ?? "none") !== filters.paymentStatus
    ) {
      return false;
    }
    if (
      filters.refundStatus !== "all" &&
      (row.refund?.status ?? "none") !== filters.refundStatus
    ) {
      return false;
    }
    if (!term) return true;
    return (
      (row.profile?.displayName ?? "").toLowerCase().includes(term) ||
      (row.user?.email ?? "").toLowerCase().includes(term) ||
      (row.profile?.location ?? "").toLowerCase().includes(term)
    );
  });
}
