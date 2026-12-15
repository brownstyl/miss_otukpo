import { ArrowRight, Crown, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const badgeVariants = ["neutral", "gold", "green", "success", "warning", "danger", "outline"] as const;

export function ActionsSection() {
  return (
    <div className="space-y-12">
      <section aria-labelledby="actions-buttons">
        <h2 id="actions-buttons" className="text-display-lg">Buttons</h2>
        <p className="mt-2 text-body text-ink-600">
          Primary for the main action, accent for celebration, outline/ghost for secondary paths.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card border border-line bg-white p-6">
          <Button>Primary</Button>
          <Button variant="accent" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            Accent
          </Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button isLoading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-card border border-line bg-white p-6">
          <Button size="sm" variant="outline">Small</Button>
          <Button size="md" variant="outline">Medium</Button>
          <Button size="lg" variant="outline">Large</Button>
          <Button
            variant="primary"
            leftIcon={<Crown className="h-4 w-4" aria-hidden="true" />}
          >
            With icon
          </Button>
        </div>
      </section>

      <section aria-labelledby="actions-badges">
        <h2 id="actions-badges" className="text-display-lg">Badges</h2>
        <div className="mt-6 flex flex-wrap gap-3 rounded-card border border-line bg-white p-6">
          {badgeVariants.map((variant) => (
            <Badge key={variant} variant={variant} dot>
              {variant}
            </Badge>
          ))}
          <Badge variant="green">Finalist</Badge>
          <Badge variant="warning">In development</Badge>
          <Badge variant="danger">Invalid vote</Badge>
        </div>
      </section>

      <section aria-labelledby="actions-cards">
        <h2 id="actions-cards" className="text-display-lg">Cards</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Card>
            <p className="text-label font-semibold uppercase tracking-[0.12em] text-accent">
              Default
            </p>
            <h3 className="mt-2 text-heading-md">Contestant card</h3>
            <p className="mt-2 text-body text-ink-600">
              White surfaces with a warm border and soft shadow.
            </p>
          </Card>
          <Card variant="feature">
            <p className="text-label font-semibold uppercase tracking-[0.12em] text-gold-300">
              Feature
            </p>
            <h3 className="mt-2 text-heading-md text-on-brand">Edition hero</h3>
            <p className="mt-2 text-body text-on-brand/75">
              Deep forest panels for celebratory, high-emphasis moments.
            </p>
          </Card>
          <Card variant="muted" className="flex flex-col justify-between">
            <div>
              <p className="text-label font-semibold uppercase tracking-[0.12em] text-accent">
                Muted
              </p>
              <h3 className="mt-2 text-heading-md">Supporting panel</h3>
              <p className="mt-2 text-body text-ink-600">Low-emphasis ivory surface.</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent-strong dark:text-accent">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Empty-state ready
            </span>
          </Card>
        </div>
      </section>
    </div>
  );
}
