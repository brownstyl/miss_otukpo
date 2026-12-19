import { Card } from "@/components/ui/Card";
import { formatNaira } from "@/lib/format";
import type { Edition } from "@/types/models";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-2 last:border-0">
      <dt className="text-caption font-semibold text-ink-600">{label}</dt>
      <dd className="text-body text-ink-900">{value}</dd>
    </div>
  );
}

export function EditionRules({ edition }: { edition: Edition }) {
  const votingMode =
    edition.votingMode === "per_edition"
      ? "One vote per phone in the edition"
      : "One vote per phone per contestant";
  const selfVoting = {
    allowed: "Allowed",
    block_own_entry: "Blocked for her own entry",
    blocked: "Contestants cannot vote",
  }[edition.selfVotingMode];
  const refundPolicy = {
    full_refund: "Full mock refund",
    partial_refund: "Partial mock refund",
    no_refund: "No refund",
  }[edition.thresholdDropRefundPolicy];

  return (
    <Card>
      <h3 className="text-heading-md text-ink-900">Rules summary</h3>
      <p className="mt-1 text-caption text-ink-600">
        Prototype defaults. Decisions marked as placeholders are still open for the organiser.
      </p>
      <dl className="mt-3">
        <Row label="Registration fee" value={formatNaira(edition.registrationFeeMinor)} />
        <Row label="Finalist target" value={`${edition.finalistTarget} finalists`} />
        <Row label="Voting" value={votingMode} />
        <Row label="Self-voting" value={selfVoting} />
        <Row label="Minimum votes" value={`${edition.minimumVotes} valid votes`} />
        <Row label="Threshold-drop refund" value={refundPolicy} />
        <Row
          label="Carried-over fee"
          value={edition.carryOverFeeRule === "pay_again" ? "Pay again next season" : "Free entry"}
        />
        <Row label="Eligibility" value="18+, female, with a connection to Otukpo (placeholder)" />
      </dl>
      <p className="mt-3 text-caption text-ink-600">
        Online votes are a selection draw for who proceeds to the physical show; they do not decide
        the winner. The winner is decided and announced at the physical show, then appointed on the
        platform by an admin.
      </p>
      <p className="mt-3 text-caption text-ink-600">
        Votes are append-only. The admin can mark a vote invalid with a logged reason, but cannot
        edit or delete it. Invalid votes never count.
      </p>
    </Card>
  );
}
