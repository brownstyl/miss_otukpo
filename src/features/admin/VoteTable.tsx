import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatDateTime } from "@/lib/format";
import type { AdminVoteRow } from "@/types/views";

type VoteFilter = "all" | "valid" | "invalid";

export function VoteTable({
  rows,
  onSelect,
}: {
  rows: AdminVoteRow[];
  onSelect: (row: AdminVoteRow) => void;
}) {
  const [filter, setFilter] = useState<VoteFilter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const invalid = row.vote.invalidatedAt !== null;
      if (filter === "valid" && invalid) return false;
      if (filter === "invalid" && !invalid) return false;
      if (!term) return true;
      return (
        row.vote.id.toLowerCase().includes(term) ||
        row.contestantName.toLowerCase().includes(term) ||
        row.vote.voterPhoneLast4.includes(term)
      );
    });
  }, [filter, query, rows]);

  const visible = filtered.slice(0, 100);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          label="Search votes"
          placeholder="Vote ID, contestant or last four"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          containerClassName="w-full sm:max-w-sm"
        />
        <Select
          label="Vote status"
          value={filter}
          onChange={(event) => setFilter(event.target.value as VoteFilter)}
          containerClassName="w-full sm:max-w-xs"
        >
          <option value="all">All votes</option>
          <option value="valid">Valid votes</option>
          <option value="invalid">Invalid votes</option>
        </Select>
      </div>

      <p className="mt-3 text-caption text-ink-600">
        Showing {visible.length} of {filtered.length} matching votes. Voter identities are never
        shown; only the last four digits of the phone hash reference are available.
      </p>

      <div className="mt-3 overflow-x-auto rounded-card border border-line bg-white shadow-soft">
        <table className="w-full text-left text-body">
          <thead className="bg-ivory-100 text-label uppercase tracking-[0.08em] text-ink-600">
            <tr>
              <th className="px-3 py-3">Vote ID</th>
              <th className="px-3 py-3">Contestant</th>
              <th className="px-3 py-3">Cast</th>
              <th className="px-3 py-3">Reference</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.vote.id} className="border-t border-line">
                <td className="px-3 py-2 font-mono text-caption text-ink-600">{row.vote.id}</td>
                <td className="px-3 py-2 text-ink-900">{row.contestantName}</td>
                <td className="px-3 py-2 text-caption text-ink-600">
                  {formatDateTime(row.vote.createdAt)}
                </td>
                <td className="px-3 py-2 text-caption text-ink-600">•••• {row.vote.voterPhoneLast4}</td>
                <td className="px-3 py-2">
                  {row.vote.invalidatedAt ? (
                    <div>
                      <Badge variant="danger">Invalid</Badge>
                      <p className="mt-1 max-w-xs text-[0.7rem] text-ink-600">
                        {row.vote.invalidReason}
                      </p>
                    </div>
                  ) : (
                    <Badge variant="success">Valid</Badge>
                  )}
                </td>
                <td className="px-3 py-2 text-right">
                  {row.vote.invalidatedAt ? (
                    <span className="text-caption text-ink-400">No action</span>
                  ) : (
                    <Button type="button" variant="outline" size="sm" onClick={() => onSelect(row)}>
                      Mark invalid
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
