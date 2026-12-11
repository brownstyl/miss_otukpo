import { Card } from "@/components/ui/Card";
import { formatNaira } from "@/lib/format";

const TICK_POSITIONS = [0, 0.5, 1];

export function RevenueSummaryPanel({
  revenueMinor,
  refundedMinor,
}: {
  revenueMinor: number;
  refundedMinor: number;
}) {
  const maxAmount = Math.max(1, revenueMinor, refundedMinor);
  const amounts = [
    { label: "Collected", amount: revenueMinor, color: "from-forest-800 to-forest-700" },
    { label: "Refunded", amount: refundedMinor, color: "from-gold-600 to-gold-300" },
  ];

  return (
    <Card className="h-full">
      <div>
        <p className="text-label font-semibold uppercase tracking-[0.12em] text-forest-800">
          Mock payments
        </p>
        <h2 className="mt-1 text-heading-md text-ink-900">Money movement</h2>
        <p className="mt-2 text-caption text-ink-600">
          Sample totals only. No real payments or refunds are processed.
        </p>
      </div>

      <dl className="mt-6 space-y-5">
        {amounts.map((item) => {
          const percent = (item.amount / maxAmount) * 100;
          return (
            <div key={item.label}>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="flex items-center gap-2 text-caption font-medium text-ink-600">
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${item.color}`}
                  />
                  {item.label}
                </dt>
                <dd className="text-sm font-semibold tabular-nums text-ink-900">
                  {formatNaira(item.amount)}
                </dd>
              </div>
              <div
                role="progressbar"
                aria-label={`${item.label} mock payments`}
                aria-valuemin={0}
                aria-valuemax={maxAmount}
                aria-valuenow={item.amount}
                aria-valuetext={formatNaira(item.amount)}
                className="relative mt-2 h-4 overflow-hidden rounded-full bg-ivory-100"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 grid grid-cols-2"
                >
                  <span className="border-r border-line/80" />
                  <span className="border-r border-line/80" />
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 z-0 rounded-full bg-gradient-to-r ${item.color} transition-[width] duration-500 motion-reduce:transition-none`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </dl>

      <div
        aria-hidden="true"
        className="mt-2 flex justify-between text-[0.7rem] tabular-nums text-ink-400"
      >
        {TICK_POSITIONS.map((position) => (
          <span key={position}>{formatNaira(Math.round(maxAmount * position))}</span>
        ))}
      </div>
    </Card>
  );
}
