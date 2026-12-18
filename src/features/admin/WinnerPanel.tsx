import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import { formatNumber } from "@/lib/format";
import type { WinnerResult } from "@/domain/winner";
import type { Edition, Winner } from "@/types/models";
import type { LeaderboardRow } from "@/types/views";

export function WinnerPanel({
  edition,
  confirmed,
  winner,
  preview,
  names,
  leaderboard,
  pending,
  onAnnounce,
}: {
  edition: Edition;
  confirmed: boolean;
  winner: Winner | null;
  preview: WinnerResult | null;
  names: Record<string, string>;
  leaderboard: LeaderboardRow[];
  pending: boolean;
  onAnnounce: (contestantId?: string, reason?: string) => Promise<boolean>;
}) {
  const [selected, setSelected] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (winner) {
    return (
      <Card variant="feature">
        <Badge variant="gold">Winner announced</Badge>
        <h2 className="mt-3 font-display text-2xl font-semibold">
          {names[winner.contestantId] ?? "Winner"}
        </h2>
        <p className="mt-1 text-body text-on-brand/80">
          {formatNumber(winner.voteCount)} valid votes ·{" "}
          {winner.method === "admin_tiebreak"
            ? "admin tie-break"
            : winner.method === "physical_pageant"
              ? "physical pageant winner"
              : "highest valid votes"}
        </p>
        {winner.reason ? <p className="mt-2 text-caption text-on-brand/70">{winner.reason}</p> : null}
        <p className="mt-3 text-caption text-on-brand/60">
          The announcement is final and the edition is completed.
        </p>
      </Card>
    );
  }

  if (!confirmed) {
    return (
      <Card>
        <h2 className="text-heading-md text-ink-900">Winner</h2>
        <p className="mt-1 text-body text-ink-600">
          Confirm the vote threshold before announcing a winner.
        </p>
      </Card>
    );
  }

  if (!preview || !preview.winnerId) {
    const tie = preview?.requiresTieBreak ? preview : null;
    return (
      <Card>
        <h2 className="text-heading-md text-ink-900">Winner</h2>
        <p className="mt-1 text-body text-ink-600">
          {tie ? "Tied finalists need an admin decision." : "No eligible winner was found."}
        </p>
        {tie ? (
          <div className="mt-4 flex flex-col gap-3">
            {tie.tiedIds.map((contestantId) => {
              const row = leaderboard.find((item) => item.contestantId === contestantId);
              return (
                <label key={contestantId} className="flex items-center gap-2 text-body text-ink-900">
                  <input
                    type="radio"
                    name="tie-winner"
                    value={contestantId}
                    checked={selected === contestantId}
                    onChange={() => setSelected(contestantId)}
                  />
                  {names[contestantId] ?? row?.displayName ?? contestantId} ·{" "}
                  {formatNumber(row?.votes ?? tie.maxVotes)} valid votes
                </label>
              );
            })}
            <Textarea
              label="Tie-break reason (10+ characters)"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              error={error ?? undefined}
            />
            <Button
              type="button"
              isLoading={pending}
              onClick={async () => {
                if (!selected || reason.trim().length < 10) {
                  setError("Choose a tied finalist and provide a reason of at least 10 characters.");
                  return;
                }
                setError(null);
                await onAnnounce(selected, reason.trim());
              }}
            >
              Announce tie-break winner
            </Button>
          </div>
        ) : null}
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-heading-md text-ink-900">Winner</h2>
      <p className="mt-2 font-display text-2xl font-semibold text-ink-900">
        {names[preview.winnerId] ?? "Highest valid votes"}
      </p>
      <p className="mt-1 text-body text-ink-600">
        {formatNumber(preview.maxVotes)} valid votes in {edition.name}.
      </p>
      <Button
        type="button"
        variant="accent"
        className="mt-4"
        isLoading={pending}
        onClick={() => void onAnnounce()}
      >
        Announce winner
      </Button>
      <p className="mt-2 text-caption text-ink-600">
        Announcement adds the winner to the Hall of Fame and is irreversible.
      </p>
    </Card>
  );
}
