import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  NoQualifierSchema,
  type NoQualifierFormValues,
} from "@/features/admin/noQualifierSchema";
import type { NoQualifierInput } from "@/features/admin/useAdminVoting";
import type { Edition } from "@/types/models";

export function NoQualifierPanel({
  edition,
  highestVotes,
  pending,
  onResolve,
}: {
  edition: Edition;
  highestVotes: number;
  pending: boolean;
  onResolve: (input: NoQualifierInput) => Promise<boolean>;
}) {
  const form = useForm<NoQualifierFormValues>({
    resolver: zodResolver(NoQualifierSchema),
    defaultValues: {
      resolution: edition.noQualifierResolution,
      reason: "",
      newThreshold: String(Math.max(0, Math.min(edition.minimumVotes - 1, highestVotes))),
      newVotingClosesAt: "",
    },
  });
  const resolution = useWatch({ control: form.control, name: "resolution" });

  const onSubmit = form.handleSubmit(async (values) => {
    await onResolve({
      resolution: values.resolution,
      reason: values.reason.trim(),
      newThreshold:
        values.resolution === "lower_threshold" ? Number(values.newThreshold) : undefined,
      newVotingClosesAt:
        values.resolution === "extend_voting" && values.newVotingClosesAt
          ? new Date(values.newVotingClosesAt).toISOString()
          : undefined,
    });
  });

  return (
    <Card variant="muted">
      <h3 className="text-heading-md text-ink-900">No one qualifies</h3>
      <p className="mt-1 text-body text-ink-600">
        No eligible finalist meets the {edition.minimumVotes}-vote threshold. Choose a resolution;
        each option requires a reason and is logged.
      </p>
      <form className="mt-4 flex flex-col gap-3" onSubmit={onSubmit} noValidate>
        <Select label="Resolution" {...form.register("resolution")}>
          <option value="extend_voting">Extend voting</option>
          <option value="lower_threshold">Lower threshold</option>
          <option value="void_edition">Void edition</option>
        </Select>

        {resolution === "lower_threshold" ? (
          <Input
            label="New threshold"
            type="number"
            min={0}
            hint={`Highest current valid-vote count: ${highestVotes}`}
            error={form.formState.errors.newThreshold?.message}
            {...form.register("newThreshold")}
          />
        ) : null}

        {resolution === "extend_voting" ? (
          <Input
            label="New voting close"
            type="datetime-local"
            error={form.formState.errors.newVotingClosesAt?.message}
            {...form.register("newVotingClosesAt")}
          />
        ) : null}

        {resolution === "void_edition" ? (
          <p className="rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-ink-600">
            Voiding is terminal: the edition closes with no winner appointed. Refund treatment remains the
            organiser’s pending decision.
          </p>
        ) : null}

        <Textarea
          label="Reason (10+ characters)"
          error={form.formState.errors.reason?.message}
          {...form.register("reason")}
        />
        <Button type="submit" isLoading={pending}>
          Resolve no-qualifier
        </Button>
      </form>
    </Card>
  );
}
