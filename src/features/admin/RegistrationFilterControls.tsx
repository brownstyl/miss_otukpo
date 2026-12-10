import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { statusOptions } from "@/features/admin/registrationFilters";
import type { Edition } from "@/types/models";
import type { PaymentStatus, RefundStatus, RegistrationStatus } from "@/types/models";

export function RegistrationFilterControls({
  editions,
  editionId,
  onEditionChange,
  query,
  onQueryChange,
  status,
  onStatusChange,
  paymentStatus,
  onPaymentChange,
  refundStatus,
  onRefundChange,
}: {
  editions: Edition[];
  editionId: string;
  onEditionChange: (value: string) => void;
  query: string;
  onQueryChange: (value: string) => void;
  status: RegistrationStatus | "all";
  onStatusChange: (value: RegistrationStatus | "all") => void;
  paymentStatus: PaymentStatus | "none" | "all";
  onPaymentChange: (value: PaymentStatus | "none" | "all") => void;
  refundStatus: RefundStatus | "none" | "all";
  onRefundChange: (value: RefundStatus | "none" | "all") => void;
}) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <Input
        label="Search registrations"
        placeholder="Name, email or location"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <Select
        label="Edition filter"
        value={editionId}
        onChange={(event) => onEditionChange(event.target.value)}
      >
        {editions.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}{item.isCurrent ? " (current)" : ""}
          </option>
        ))}
      </Select>
      <Select
        label="Status filter"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as RegistrationStatus | "all")
        }
      >
        <option value="all">All statuses</option>
        {statusOptions.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <Select
        label="Payment filter"
        value={paymentStatus}
        onChange={(event) =>
          onPaymentChange(event.target.value as PaymentStatus | "none" | "all")
        }
      >
        <option value="all">All payments</option>
        <option value="none">No payment</option>
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="failed">Failed</option>
      </Select>
      <Select
        label="Refund filter"
        value={refundStatus}
        onChange={(event) =>
          onRefundChange(event.target.value as RefundStatus | "none" | "all")
        }
      >
        <option value="all">All refunds</option>
        <option value="none">No refund</option>
        <option value="pending">Pending</option>
        <option value="processed">Processed</option>
        <option value="reversed">Reversed</option>
      </Select>
    </div>
  );
}
