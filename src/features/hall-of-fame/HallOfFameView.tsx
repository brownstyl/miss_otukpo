import { Crown } from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/lib/format";
import type { HallOfFameEntry } from "@/types/views";

export function HallOfFameView({ entries }: { entries: HallOfFameEntry[] }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<Crown className="h-6 w-6" aria-hidden="true" />}
        title="History will appear after the first completed edition"
        description="The winner of the current edition becomes the first entry in the Hall of Fame."
      />
    );
  }

  return (
    <ol className="flex flex-col gap-4">
      {entries.map(({ winner, edition, contestant }) => (
        <li key={winner.id}>
          <Card className="sm:p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gold-500/15 text-gold-600">
                <Crown className="h-8 w-8" aria-hidden="true" />
              </div>
              <Avatar
                name={contestant?.displayName ?? "Sample winner"}
                gradient={contestant?.avatarGradient ?? "gold-forest"}
                src={contestant?.avatarUrl}
                size="lg"
                decorative
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-label font-semibold uppercase tracking-[0.12em] text-gold-600">
                    {edition.year} winner
                  </p>
                  <Badge variant="outline">{edition.name}</Badge>
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink-900">
                  {contestant?.displayName ?? "Sample winner"}
                </h2>
                <p className="mt-1 text-body text-ink-600">
                  {formatNumber(winner.voteCount)} valid votes recorded
                  {winner.method === "admin_tiebreak" ? " · legacy admin tie-break" : ""}
                  {winner.method === "physical_pageant" ? " · appointed after the physical show" : ""}
                </p>
                {contestant && edition.isCurrent ? (
                  <Link
                    to={`/contestants/${contestant.id}`}
                    className="mt-2 inline-flex text-caption font-semibold text-accent hover:text-accent-strong"
                  >
                    View profile
                  </Link>
                ) : null}
                {winner.reason ? (
                  <p className="mt-2 text-caption text-ink-600">Reason: {winner.reason}</p>
                ) : null}
              </div>
            </div>
          </Card>
        </li>
      ))}
    </ol>
  );
}
