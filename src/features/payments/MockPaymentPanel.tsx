import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatNaira } from "@/lib/format";

interface MockPaymentPanelProps {
  amountMinor: number;
  pending: boolean;
  error: string | null;
  onPay: () => void;
}

export function MockPaymentPanel({ amountMinor, pending, error, onPay }: MockPaymentPanelProps) {
  return (
    <Card>
      <div className="flex items-start gap-3 rounded-control border border-success/30 bg-success/10 p-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success-ink" aria-hidden="true" />
        <div>
          <p className="text-body font-semibold text-success-ink">Demo payment — no real money is charged.</p>
          <p className="mt-0.5 text-caption text-ink-600">
            No card data is collected, sent, or stored.
          </p>
        </div>
      </div>

      <p className="mt-5 text-label font-semibold uppercase tracking-[0.1em] text-ink-400">
        Amount due
      </p>
      <p className="mt-1 font-display text-3xl font-semibold text-ink-900">
        {formatNaira(amountMinor)}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Input
          label="Card number"
          containerClassName="sm:col-span-3"
          value="4242 4242 4242 4242"
          readOnly
          disabled
        />
        <Input label="Expiry" value="12/30" readOnly disabled />
        <Input label="CVC" value="123" readOnly disabled />
        <Input label="Name on card" value="Sample Contestant" readOnly disabled />
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-caption font-medium text-danger-ink">
          {error}
        </p>
      ) : null}

      <Button type="button" className="mt-5 w-full" isLoading={pending} onClick={onPay}>
        Pay {formatNaira(amountMinor)} (demo)
      </Button>
      <p className="mt-2 text-center text-caption text-ink-600">
        Refunds are simulated. The organiser's refund policy is shown before payment.
      </p>
    </Card>
  );
}
