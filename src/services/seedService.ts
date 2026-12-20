import { sha256Hex } from "@/lib/hash";
import { nowIso } from "@/lib/dates";
import type {
  Payment,
  Refund,
  Registration,
  Vote,
  VoterVerification,
} from "@/types/models";
import {
  readMeta,
  storageKeys,
  writeJson,
  writeMeta,
} from "@/services/storage";
import { sampleFinalists, sampleNotSelected } from "@/mocks/sampleNames";
import { buildPeople } from "@/mocks/seedPeople";
import { buildEditions } from "@/mocks/seedEdition";
import {
  buildFounder,
  buildNews,
  buildSeedAudit,
  buildWinners,
} from "@/mocks/seedContent";
import { selectFinalistsBySeed } from "@/domain/draw";
import { at, createSalt, reanchorSeedBase, SAMPLE_SEED } from "@/mocks/seedUtils";

export function ensureSeeded(): void {
  if (readMeta()) return;
  reanchorSeedBase();

  const salt = createSalt();
  const { users, profiles, admin, historicalWinnerIds } = buildPeople(salt);
  const { edition, historical } = buildEditions();
  const allPeople = [...sampleFinalists, ...sampleNotSelected];

  // The seeded draw result is derived from the published seed, so the snapshot,
  // the audit entry, and the seed agreement are all reproducible.
  const candidateIds = allPeople.map(
    (_, index) => `reg_${String(index + 1).padStart(3, "0")}`,
  );
  const draw = selectFinalistsBySeed({
    candidateIds,
    finalistTarget: edition.finalistTarget,
    seed: SAMPLE_SEED,
  });
  const selectedIds = new Set(draw.selectedIds);

  // Map the documented finalist and not-selected people onto the registration
  // IDs the seed actually selects and rejects.
  const registrationIdByPerson = new Map<number, string>();
  sampleFinalists.forEach((_, index) => {
    registrationIdByPerson.set(index, draw.selectedIds[index]!);
  });
  sampleNotSelected.forEach((_, index) => {
    registrationIdByPerson.set(sampleFinalists.length + index, draw.notSelectedIds[index]!);
  });

  const registrations: Registration[] = [];
  const payments: Payment[] = [];
  const refunds: Refund[] = [];

  allPeople.forEach((_, index) => {
    const registrationId = registrationIdByPerson.get(index)!;
    const paymentId = `pay_${String(index + 1).padStart(3, "0")}`;
    const isSelected = selectedIds.has(registrationId);
    const refundId = isSelected ? null : `ref_${String(index + 1).padStart(3, "0")}`;

    payments.push({
      id: paymentId,
      registrationId,
      editionId: edition.id,
      amountMinor: edition.registrationFeeMinor,
      currency: "NGN",
      status: "paid",
      provider: "mock",
      reference: `MOCK-${String(index + 1).padStart(4, "0")}`,
      createdAt: at(-40),
      paidAt: at(-40),
    });

    if (!isSelected && refundId) {
      refunds.push({
        id: refundId,
        paymentId,
        registrationId,
        amountMinor: edition.registrationFeeMinor,
        currency: "NGN",
        status: "processed",
        reason: "not_selected",
        createdAt: at(-14),
        processedAt: at(-14),
        note: "Sample full refund.",
      });
    }

    registrations.push({
      id: registrationId,
      editionId: edition.id,
      contestantId: profiles[index]!.id,
      status: isSelected ? "finalist" : "not_selected",
      paymentId,
      refundId,
      registeredAt: at(-40),
      paidAt: at(-40),
      selectedAt: isSelected ? at(-14) : null,
      droppedAt: null,
      carriedOverToEditionId: null,
      isCarriedOver: false,
      drawBatchId: "drw_seed",
      statusReason: null,
      createdAt: at(-40),
      updatedAt: at(-14),
    });
  });

  const votes: Vote[] = [];
  const verifications: VoterVerification[] = [];
  let voteIndex = 0;
  sampleFinalists.forEach((person, personIndex) => {
    for (let i = 0; i < person.votes; i += 1) {
      voteIndex += 1;
      const phoneHash = sha256Hex(`${salt}:sample-voter-${voteIndex}`);
      const suffix = String(1000 + voteIndex).padStart(4, "0");
      const verificationId = `ver_${String(voteIndex).padStart(5, "0")}`;
      verifications.push({
        id: verificationId,
        editionId: edition.id,
        phoneHash,
        phoneLast4: suffix,
        otpRequestedAt: at(-10),
        expiresAt: at(-9),
        verifiedAt: at(-10),
        attempts: 1,
        status: "verified",
      });
      votes.push({
        id: `vote_${String(voteIndex).padStart(5, "0")}`,
        editionId: edition.id,
        contestantId: profiles[personIndex]!.id,
        voterVerificationId: verificationId,
        voterPhoneHash: phoneHash,
        voterPhoneLast4: suffix,
        createdAt: at(-10),
        invalidatedAt: null,
        invalidReason: null,
      });
    }
  });

  const seedInput = {
    editionId: edition.id,
    adminId: admin.id,
    seedHash: edition.drawCommitment?.seedHash,
    winnerIds: historicalWinnerIds,
    finalistTarget: edition.finalistTarget,
    draw,
  };

  writeJson(storageKeys.users, users);
  writeJson(storageKeys.profiles, profiles);
  writeJson(storageKeys.editions, [edition, ...historical]);
  writeJson(storageKeys.registrations, registrations);
  writeJson(storageKeys.payments, payments);
  writeJson(storageKeys.refunds, refunds);
  writeJson(storageKeys.verifications, verifications);
  writeJson(storageKeys.votes, votes);
  writeJson(storageKeys.winners, buildWinners(seedInput));
  writeJson(storageKeys.news, buildNews());
  writeJson(storageKeys.founder, buildFounder());
  writeJson(storageKeys.audit, buildSeedAudit(seedInput));
  writeMeta({ schemaVersion: 1, seededAt: nowIso(), salt });
}
