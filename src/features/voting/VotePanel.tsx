import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatDateTime } from "@/lib/format";
import type { Edition } from "@/types/models";
import type { PublicContestant } from "@/types/views";
import { OtpSchema, PhoneSchema, type OtpFormValues, type PhoneFormValues } from "./schemas";
import { useContestantVote } from "./useContestantVote";
import { VotingClosedNotice } from "./VotingClosedNotice";

export function VotePanel({
  edition,
  contestant,
  onVoted,
}: {
  edition: Edition;
  contestant: PublicContestant;
  onVoted: () => void;
}) {
  const vote = useContestantVote({
    edition,
    contestantId: contestant.contestantId,
    onVoted,
  });
  const phoneForm = useForm<PhoneFormValues>({ resolver: zodResolver(PhoneSchema) });
  const codeForm = useForm<OtpFormValues>({ resolver: zodResolver(OtpSchema) });

  const now = Date.now();
  const votingOpen =
    edition.status === "voting_open" &&
    Date.parse(edition.votingOpensAt) <= now &&
    now < Date.parse(edition.votingClosesAt);
  const canBeVoted = contestant.registration.status === "finalist";

  if (!votingOpen || !canBeVoted) {
    return <VotingClosedNotice edition={edition} contestant={contestant} />;
  }

  if (vote.step === "success") {
    return (
      <div role="status" className="rounded-control border border-success/30 bg-success/10 p-4">
        <p className="text-body font-semibold text-success-ink">Vote confirmed</p>
        <p className="mt-1 text-body text-ink-600">
          Your vote for {contestant.profile.displayName} is final. She now has{" "}
          {contestant.validVotes.toLocaleString("en-NG")} valid votes.
        </p>
        <p className="mt-2 text-caption text-ink-600">
          Share the profile to bring more supporters.
        </p>
      </div>
    );
  }

  if (vote.step === "blocked") {
    return (
      <div className="flex flex-col gap-3" role="status">
        <p className="text-body font-semibold text-ink-900">
          {vote.eligibility?.message ?? "This phone cannot vote here."}
        </p>
        {vote.eligibility?.existingVotes.length ? (
          <ul className="space-y-2">
            {vote.eligibility.existingVotes.map((existing) => (
              <li
                key={`${existing.contestantId}-${existing.createdAt}`}
                className="rounded-control border border-line bg-ivory-100 p-3 text-caption text-ink-600"
              >
                Voted for <span className="font-semibold text-ink-900">{existing.displayName}</span>{" "}
                on {formatDateTime(existing.createdAt)}
                {existing.invalidatedAt ? (
                  <Badge variant="danger" className="ml-2">
                    Invalid vote
                  </Badge>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        <Button type="button" variant="outline" size="sm" onClick={vote.reset}>
          Use a different phone
        </Button>
      </div>
    );
  }

  if (vote.step === "confirm") {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-body font-semibold text-ink-900">
          Confirm your vote for {contestant.profile.displayName}
        </p>
        <p className="text-caption text-ink-600">
          A vote is final. It cannot be changed or cast again from this phone.
        </p>
        {vote.error ? (
          <p role="alert" className="text-caption font-medium text-danger-ink">
            {vote.error}
          </p>
        ) : null}
        <Button type="button" isLoading={vote.pending} onClick={() => void vote.confirmVote()}>
          Confirm vote
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={vote.reset}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-body font-semibold text-ink-900">
          {vote.step === "phone" ? "Vote with your phone" : `Enter the code for •••• ${vote.phoneLast4 ?? ""}`}
        </p>
        <p className="mt-1 text-caption text-ink-600">
          We store a salted hash and the last four digits only. One verified phone counts once.
        </p>
      </div>

      {vote.error ? (
        <p role="alert" className="text-caption font-medium text-danger-ink">
          {vote.error}
        </p>
      ) : null}

      {vote.step === "phone" ? (
        <form className="flex flex-col gap-3" onSubmit={phoneForm.handleSubmit((values) => void vote.requestCode(values.phone))}>
          <Input
            label="Phone number"
            type="tel"
            autoComplete="tel"
            placeholder="0803 000 0000"
            error={phoneForm.formState.errors.phone?.message}
            {...phoneForm.register("phone")}
          />
          <Button type="submit" isLoading={vote.pending}>
            Send code
          </Button>
        </form>
      ) : (
        <form className="flex flex-col gap-3" onSubmit={codeForm.handleSubmit((values) => void vote.verifyCode(values.code))}>
          <Input
            label="One-time code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            hint={vote.demoCode ? `Demo code: ${vote.demoCode}` : undefined}
            error={codeForm.formState.errors.code?.message}
            {...codeForm.register("code")}
          />
          <Button type="submit" isLoading={vote.pending}>
            Verify code
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={vote.resendRemaining > 0 || vote.pending}
              onClick={() => void vote.requestCode(vote.phone)}
            >
              {vote.resendRemaining > 0 ? `Resend in ${vote.resendRemaining}s` : "Resend code"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={vote.reset}>
              Change number
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export function VotePanelCard(props: {
  edition: Edition;
  contestant: PublicContestant;
  onVoted: () => void;
}) {
  return (
    <Card>
      <VotePanel {...props} />
    </Card>
  );
}
