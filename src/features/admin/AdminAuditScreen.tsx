import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Select } from "@/components/ui/Select";
import { useAdminAudit } from "@/features/admin/useAdminAudit";
import { formatDateTime } from "@/lib/format";

export function AdminAuditScreen() {
  const { entries, editions, edition, overrideCount, loading, error, reload } = useAdminAudit();
  const [action, setAction] = useState("all");
  const [editionFilter, setEditionFilter] = useState("all");

  const actions = useMemo(
    () => Array.from(new Set(entries.map((entry) => entry.action))).sort(),
    [entries],
  );

  const filtered = useMemo(
    () =>
      entries.filter((entry) => {
        if (action !== "all" && entry.action !== action) return false;
        if (editionFilter !== "all" && entry.editionId !== editionFilter) return false;
        return true;
      }),
    [action, editionFilter, entries],
  );

  if (loading) return <PageSkeleton cards={3} />;
  if (error) return <ErrorState description={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Audit log"
        description={`Read-only trail for ${edition?.name ?? "the prototype"}. Draw overrides used: ${overrideCount} / 1.`}
        actions={<Badge variant="gold">Override count: {overrideCount}</Badge>}
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Select
          label="Action"
          value={action}
          onChange={(event) => setAction(event.target.value)}
          containerClassName="w-full sm:max-w-xs"
        >
          <option value="all">All actions</option>
          {actions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
        <Select
          label="Edition"
          value={editionFilter}
          onChange={(event) => setEditionFilter(event.target.value)}
          containerClassName="w-full sm:max-w-xs"
        >
          <option value="all">All editions</option>
          {editions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState
            title="No activity recorded"
            description="Actions appear here as the admin runs the season."
          />
        ) : (
          <div className="overflow-x-auto rounded-card border border-line bg-white shadow-soft">
            <table className="w-full text-left text-body">
              <thead className="bg-ivory-100 text-label uppercase tracking-[0.08em] text-ink-600">
                <tr>
                  <th className="px-3 py-3">Time</th>
                  <th className="px-3 py-3">Actor</th>
                  <th className="px-3 py-3">Action</th>
                  <th className="px-3 py-3">Entity</th>
                  <th className="px-3 py-3">Summary</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => {
                  const isDraw =
                    entry.action === "draw.run" || entry.action === "draw.override";
                  return (
                    <tr key={entry.id} className="border-t border-line align-top">
                      <td className="px-3 py-2 text-caption text-ink-600">
                        {formatDateTime(entry.at)}
                      </td>
                      <td className="px-3 py-2 text-caption text-ink-600">
                        {entry.actorRole}
                        {entry.actorId ? <span className="block text-[0.7rem]">{entry.actorId}</span> : null}
                      </td>
                      <td className="px-3 py-2">
                        <Badge variant={isDraw ? "gold" : "outline"}>{entry.action}</Badge>
                      </td>
                      <td className="px-3 py-2 text-caption text-ink-600">
                        {entry.entityType}
                        <span className="block text-[0.7rem]">{entry.entityId}</span>
                      </td>
                      <td className="px-3 py-2">
                        <p className="text-caption text-ink-900">{entry.summary}</p>
                        {isDraw ? (
                          <details className="mt-1">
                            <summary className="cursor-pointer text-caption font-semibold text-forest-800">
                              Draw details
                            </summary>
                            <dl className="mt-2 grid gap-1 text-[0.7rem] text-ink-600">
                              <div>Seed: {String(entry.metadata.seed ?? "—")}</div>
                              <div>Hash: {String(entry.metadata.seedHash ?? "—")}</div>
                              <div>
                                Commitment verified:{" "}
                                {String(entry.metadata.commitmentVerified ?? "—")}
                              </div>
                              <div>Draw number: {String(entry.metadata.drawNumber ?? "—")}</div>
                              <div>
                                Selected:{" "}
                                {Array.isArray(entry.metadata.selectedIds)
                                  ? entry.metadata.selectedIds.length
                                  : "—"}
                              </div>
                            </dl>
                            <pre className="mt-2 max-h-48 overflow-auto rounded-control bg-ivory-100 p-2 text-[0.65rem] text-ink-600">
                              {JSON.stringify(entry.metadata, null, 2)}
                            </pre>
                          </details>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 text-caption text-ink-600">
        The audit log is append-only. There is no edit or delete action in this interface.
      </p>
    </div>
  );
}
