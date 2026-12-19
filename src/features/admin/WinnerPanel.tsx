import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { formatNumber } from "@/lib/format";
import type { Winner } from "@/types/models";

function methodLabel(method: Winner["method"]): string {
  if (method === "physical_pageant") return "appointed after the physical show";
  if (method === "admin_tiebreak") return "legacy admin tie-break";
  return "legacy vote record";
}

export function WinnerPanel({
  winner,
  names,
}: {
  winner: Winner | null;
  names: Record<string, string>;
}) {
  if (winner) {
    return (
      <Card variant="feature">
        <Badge variant="gold">Winner appointed</Badge>
        <h2 className="mt-3 font-display text-2xl font-semibold">
          {names[winner.contestantId] ?? "Winner"}
        </h2>
        <p className="mt-1 text-body text-on-brand/80">
          {formatNumber(winner.voteCount)} valid votes at appointment · {methodLabel(winner.method)}
        </p>
        {winner.reason ? <p className="mt-2 text-caption text-on-brand/70">{winner.reason}</p> : null}
        <p className="mt-3 text-caption text-on-brand/60">
          The winner was decided at the physical show and appointed to the Hall of Fame. The edition
          is completed.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-heading-md text-ink-900">Winner appointment</h2>
      <p className="mt-1 text-body text-ink-600">
        The winner is decided at the physical show. After the show, open the winner&apos;s
        registration and use &ldquo;Move to Hall of Fame&rdquo; to appoint her. The platform does
        not calculate a winner from votes.
      </p>
      <Link
        to="/admin/registrations"
        className={buttonVariants({ variant: "outline", className: "mt-4" })}
      >
        Go to registrations
      </Link>
    </Card>
  );
}
