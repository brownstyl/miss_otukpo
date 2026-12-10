import type { EditionFormValues } from "@/features/admin/editionSchema";

export function blankEditionValues(isCurrent: boolean): EditionFormValues {
  return {
    name: "",
    year: new Date().getFullYear(),
    slug: "",
    registrationFeeNaira: 2000,
    registrationOpensAt: "",
    registrationClosesAt: "",
    finalistTarget: 10,
    votingOpensAt: "",
    votingClosesAt: "",
    minimumVotes: 20,
    contestDate: "",
    votingMode: "per_edition",
    selfVotingMode: "block_own_entry",
    drawTransparencyMode: "committed_hash",
    noQualifierResolution: "extend_voting",
    carryOverFeeRule: "pay_again",
    thresholdDropRefundPolicy: "full_refund",
    isCurrent,
  };
}
