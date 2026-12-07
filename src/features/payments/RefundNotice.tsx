import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatDateTime, formatNaira } from "@/lib/format";
import type { Refund, RefundReason } from "@/types/models";

const reasonLabels: Record<RefundReason, string> = {
  not_selected: "Not selected in the draw",
  threshold_dropped: "Dropped at the vote threshold",
  withdrawn: "Withdrawal",
  disqualified: "Disqualification",
  edition_voided: "Edition voided",
};

export function RefundNotice({ refund }: { refund: Refund }) {
  return (
    <Card variant="muted">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-heading-md text-ink-900">Refund</h3>
        <Badge
          variant={refund.status === "processed" ? "success" : refund.status === "reversed" ? "danger" : "warning"}
          dot
        >
          {refund.status}
        </Badge>
      </div>
      <dl className="mt-3 grid gap-2 text-body sm:grid-cols-2">
        <div>
          <dt className="text-caption text-ink-600">Amount</dt>
          <dd className="font-semibold text-ink-900">{formatNaira(refund.amountMinor)}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Reason</dt>
          <dd className="text-ink-900">{reasonLabels[refund.reason]}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Created</dt>
          <dd className="text-ink-900">{formatDateTime(refund.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-caption text-ink-600">Processed</dt>
          <dd className="text-ink-900">{formatDateTime(refund.processedAt)}</dd>
        </div>
      </dl>
      {refund.note ? <p className="mt-3 text-caption text-ink-600">{refund.note}</p> : null}
    </Card>
  );
}
