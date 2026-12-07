import type { RefundReason, RefundStatus, ThresholdDropRefundPolicy } from "@/types/models";

export interface RefundDecision {
  amountMinor: number;
  reason: RefundReason | null;
  status: RefundStatus | null;
  policyPending: boolean;
}

export function fullRefund(amountMinor: number, reason: RefundReason): RefundDecision {
  return { amountMinor, reason, status: "processed", policyPending: false };
}

export function refundForNotSelected(amountMinor: number): RefundDecision {
  return fullRefund(amountMinor, "not_selected");
}

export function refundForThresholdDrop(
  amountMinor: number,
  policy: ThresholdDropRefundPolicy,
  partialAmountMinor?: number,
): RefundDecision {
  if (policy === "full_refund") return fullRefund(amountMinor, "threshold_dropped");
  if (policy === "partial_refund") {
    return {
      amountMinor: Math.min(partialAmountMinor ?? 0, amountMinor),
      reason: "threshold_dropped",
      status: "processed",
      policyPending: false,
    };
  }
  return { amountMinor: 0, reason: null, status: null, policyPending: false };
}

export function refundForWithdrawnOrDisqualified(
  reason: "withdrawn" | "disqualified",
): RefundDecision {
  return { amountMinor: 0, reason, status: null, policyPending: true };
}

export function isNonRefundableFinalist(): RefundDecision {
  return { amountMinor: 0, reason: null, status: null, policyPending: false };
}
