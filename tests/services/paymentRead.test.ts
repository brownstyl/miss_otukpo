import { beforeEach, describe, expect, it } from "vitest";
import {
  getPaymentForRegistration,
  getRefundForRegistration,
} from "@/services/paymentService";
import { freshSeed, readRegistrations } from "./helpers";

describe("payment and refund reads", () => {
  beforeEach(() => freshSeed());

  it("reads the payment and refund for a registration", async () => {
    const registration = readRegistrations().find((item) => item.status === "not_selected");
    expect(registration).toBeDefined();

    const payment = await getPaymentForRegistration(registration!.id);
    expect(payment?.status).toBe("paid");

    const refund = await getRefundForRegistration(registration!.id);
    expect(refund?.reason).toBe("not_selected");
    expect(refund?.status).toBe("processed");
  });
});
