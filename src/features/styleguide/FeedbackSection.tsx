import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/toastContext";

export function FeedbackSection() {
  const { toast } = useToast();

  return (
    <div className="space-y-12">
      <section aria-labelledby="feedback-loading">
        <h2 id="feedback-loading" className="text-display-lg">Loading skeletons</h2>
        <div className="mt-6 grid gap-5 rounded-card border border-line bg-white p-6 sm:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton variant="avatar" />
              <div className="w-full space-y-2">
                <Skeleton className="w-2/3" />
                <Skeleton className="w-1/2" />
              </div>
            </div>
            <Skeleton variant="row" />
            <Skeleton variant="row" />
          </div>
          <Skeleton variant="card" />
        </div>
      </section>

      <section aria-labelledby="feedback-empty">
        <h2 id="feedback-empty" className="text-display-lg">Empty state</h2>
        <div className="mt-6">
          <EmptyState
            icon={<Inbox className="h-6 w-6" aria-hidden="true" />}
            title="No updates yet"
            description="Published news and phase announcements will appear here."
            action={<Button variant="outline">View the edition</Button>}
          />
        </div>
      </section>

      <section aria-labelledby="feedback-toasts">
        <h2 id="feedback-toasts" className="text-display-lg">Toasts</h2>
        <div className="mt-6 flex flex-wrap gap-3 rounded-card border border-line bg-white p-6">
          <Button
            variant="outline"
            onClick={() => toast({ title: "Vote counted", description: "Sample success state." })}
          >
            Success toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Vote blocked",
                description: "Sample error state for a blocked self-vote.",
                variant: "error",
              })
            }
          >
            Error toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast({
                title: "Demo note",
                description: "Prototype data is not real.",
                variant: "info",
              })
            }
          >
            Info toast
          </Button>
        </div>
        <Card variant="muted" className="mt-4">
          <p className="text-body text-ink-600">
            Toasts are announced via <code>aria-live</code> and disappear after five seconds.
          </p>
        </Card>
      </section>
    </div>
  );
}
