import { describe, expect, it } from "vitest";
import {
  refundForNotSelected,
  refundForThresholdDrop,
  refundForWithdrawnOrDisqualified,
  isNonRefundableFinalist,
} from "@/domain/refunds";

describe("refund decisions", () => {
  it("refunds a not-selected registration in full", () => {
    expect(refundForNotSelected(200_000)).toMatchObject({
      amountMinor: 200_000,
      reason: "not_selected",
      status: "processed",
      policyPending: false,
    });
  });

  it("applies the configured threshold-drop policy", () => {
    expect(refundForThresholdDrop(200_000, "full_refund").amountMinor).toBe(200_000);
    expect(refundForThresholdDrop(200_000, "partial_refund", 100_000).amountMinor).toBe(100_000);
    expect(refundForThresholdDrop(200_000, "no_refund").amountMinor).toBe(0);
  });

  it("leaves withdrawal/disqualification refunds pending", () => {
    expect(refundForWithdrawnOrDisqualified("withdrawn").policyPending).toBe(true);
    expect(refundForWithdrawnOrDisqualified("disqualified").amountMinor).toBe(0);
  });

  it("does not refund a finalist who competed", () => {
    expect(isNonRefundableFinalist().amountMinor).toBe(0);
  });
});
