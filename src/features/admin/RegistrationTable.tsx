import { Badge } from "@/components/ui/Badge";
import { formatDate, formatNaira } from "@/lib/format";
import type { AdminRegistrationRow } from "@/types/views";
import {
  registrationStatusLabel,
  registrationStatusVariant,
} from "@/features/admin/registrationStatus";

export function RegistrationTable({
  rows,
  onSelect,
}: {
  rows: AdminRegistrationRow[];
  onSelect: (row: AdminRegistrationRow) => void;
}) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-card border border-line bg-white shadow-soft md:block">
        <table className="w-full text-left text-body">
          <thead className="bg-ivory-100 text-label uppercase tracking-[0.08em] text-ink-600">
            <tr>
              <th className="px-4 py-3">Contestant</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Registered</th>
              <th className="px-4 py-3">Refund</th>
              <th className="px-4 py-3">Carried over</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.registration.id} className="border-t border-line align-top">
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink-900">
                    {row.profile?.displayName ?? "Unknown contestant"}
                  </p>
                  <p className="text-caption text-ink-600">{row.user?.email ?? "No email"}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={registrationStatusVariant[row.registration.status]}>
                    {registrationStatusLabel[row.registration.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-caption text-ink-600">
                  {row.payment ? `${formatNaira(row.payment.amountMinor)} · ${row.payment.status}` : "—"}
                </td>
                <td className="px-4 py-3 text-caption text-ink-600">
                  {formatDate(row.registration.registeredAt)}
                </td>
                <td className="px-4 py-3 text-caption text-ink-600">
                  {row.refund ? `${formatNaira(row.refund.amountMinor)} · ${row.refund.status}` : "—"}
                </td>
                <td className="px-4 py-3 text-caption text-ink-600">
                  {row.registration.isCarriedOver ? "Yes" : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onSelect(row)}
                    className="rounded-control px-3 py-1.5 text-caption font-semibold text-forest-800 hover:bg-forest-100"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <button
            key={row.registration.id}
            type="button"
            onClick={() => onSelect(row)}
            className="rounded-card border border-line bg-white p-4 text-left shadow-soft"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-ink-900">
                  {row.profile?.displayName ?? "Unknown contestant"}
                </p>
                <p className="text-caption text-ink-600">{row.user?.email ?? "No email"}</p>
              </div>
              <Badge variant={registrationStatusVariant[row.registration.status]}>
                {registrationStatusLabel[row.registration.status]}
              </Badge>
            </div>
            <p className="mt-2 text-caption text-ink-600">
              {row.payment ? `${formatNaira(row.payment.amountMinor)} paid` : "No payment"} ·{" "}
              {formatDate(row.registration.registeredAt)}
            </p>
          </button>
        ))}
      </div>
    </>
  );
}
