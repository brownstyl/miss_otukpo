import { commitSeed } from "@/domain/draw";
import type { Edition } from "@/types/models";
import { at, SAMPLE_SEED } from "@/mocks/seedUtils";

export function buildEditions(): { edition: Edition; historical: Edition[] } {
  const edition: Edition = {
    id: "edt_2027",
    name: "Miss Otukpo 2027",
    year: 2027,
    slug: "miss-otukpo-2027",
    currency: "NGN",
    registrationFeeMinor: 200_000,
    registrationOpensAt: at(-58),
    registrationClosesAt: at(-16),
    finalistTarget: 10,
    votingOpensAt: at(-15),
    votingClosesAt: at(6),
    minimumVotes: 20,
    contestDate: at(20),
    status: "voting_open",
    votingMode: "per_edition",
    selfVotingMode: "block_own_entry",
    drawTransparencyMode: "committed_hash",
    noQualifierResolution: "extend_voting",
    carryOverFeeRule: "pay_again",
    thresholdDropRefundPolicy: "full_refund",
    isCurrent: true,
    drawCommitment: {
      seedHash: commitSeed(SAMPLE_SEED),
      committedAt: at(-17),
      revealedSeed: String(SAMPLE_SEED),
      revealedAt: at(-14),
      auditEntryId: "aud_seed_commitment",
    },
    createdAt: at(-100),
    updatedAt: at(-14),
  };

  const historical: Edition[] = [2026, 2025].map(
    (year, index): Edition => ({
      ...edition,
      id: `edt_${year}`,
      name: `Miss Otukpo ${year}`,
      year,
      slug: `miss-otukpo-${year}`,
      status: "completed",
      isCurrent: false,
      registrationOpensAt: at(-500 - index * 400),
      registrationClosesAt: at(-460 - index * 400),
      votingOpensAt: at(-450 - index * 400),
      votingClosesAt: at(-430 - index * 400),
      contestDate: at(-410 - index * 400),
      drawCommitment: null,
    }),
  );

  return { edition, historical };
}
