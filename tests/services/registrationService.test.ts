import { beforeEach, describe, expect, it } from "vitest";
import { saveProfile, setProfilePublished, signup } from "@/services/authService";
import { payForRegistration } from "@/services/paymentService";
import { registerForEdition } from "@/services/registrationService";
import { readJson, storageKeys } from "@/services/storage";
import type { ContestantProfile, Payment, Registration } from "@/types/models";
import { currentEdition, daysFromNow, freshSeed, setEdition } from "./helpers";

const ACTOR = "usr_001";

async function createPublishedContestant(): Promise<ContestantProfile> {
  const user = await signup({
    name: "Test Contestant",
    email: "test-contestant@example.com",
    phone: "+2348098880001",
    password: "Demo1234!",
  });
  await saveProfile(user.id, {
    displayName: "Test Contestant",
    age: 22,
    location: "Otukpo",
    bio: "Sample contestant bio.",
    aboutMe: "Sample contestant about-me copy.",
  });
  return setProfilePublished(user.id, true);
}

function openRegistration() {
  return setEdition({
    status: "registration_open",
    registrationOpensAt: daysFromNow(-1),
    registrationClosesAt: daysFromNow(7),
  });
}

describe("registration and mock payment services", () => {
  beforeEach(() => freshSeed());

  it("rejects registration outside the registration window", async () => {
    const profile = await createPublishedContestant();
    await expect(
      registerForEdition({
        editionId: currentEdition().id,
        contestantId: profile.id,
      }),
    ).rejects.toThrow(/not open/i);
  });

  it("registers a published profile and persists a paid mock payment", async () => {
    const edition = openRegistration();
    const profile = await createPublishedContestant();
    const draft = await registerForEdition({ editionId: edition.id, contestantId: profile.id });

    expect(draft.status).toBe("draft");

    const result = await payForRegistration(
      { registrationId: draft.id, amountMinor: edition.registrationFeeMinor },
      ACTOR,
    );

    expect(result.registration.status).toBe("registered");
    expect(result.payment.status).toBe("paid");
    expect(result.payment.provider).toBe("mock");

    const payments = readJson<Payment[]>(storageKeys.payments, []);
    expect(payments.some((payment) => payment.registrationId === draft.id)).toBe(true);

    const stored = readJson<Registration[]>(storageKeys.registrations, []).find(
      (registration) => registration.id === draft.id,
    );
    expect(stored?.status).toBe("registered");
    expect(stored?.paymentId).toBe(result.payment.id);
  });

  it("rejects a second registration in the same edition", async () => {
    const edition = openRegistration();
    const profile = await createPublishedContestant();
    await registerForEdition({ editionId: edition.id, contestantId: profile.id });

    await expect(
      registerForEdition({ editionId: edition.id, contestantId: profile.id }),
    ).rejects.toThrow(/already have a registration/i);
  });

  it("rejects a payment whose amount does not match the edition fee", async () => {
    const edition = openRegistration();
    const profile = await createPublishedContestant();
    const draft = await registerForEdition({ editionId: edition.id, contestantId: profile.id });

    await expect(
      payForRegistration(
        { registrationId: draft.id, amountMinor: edition.registrationFeeMinor + 1 },
        ACTOR,
      ),
    ).rejects.toThrow(/does not match/i);
  });
});
