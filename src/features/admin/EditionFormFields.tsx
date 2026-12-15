import type { UseFormReturn } from "react-hook-form";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { EditionFormValues } from "@/features/admin/editionSchema";

export function EditionFormFields({
  form,
  disabled,
}: {
  form: UseFormReturn<EditionFormValues>;
  disabled: boolean;
}) {
  const { register, formState } = form;

  return (
    <fieldset disabled={disabled} className="flex flex-col gap-6 disabled:opacity-70">
      <Card>
        <h2 className="text-heading-md text-ink-900">Identity</h2>
        <p className="mt-1 text-caption text-ink-600">
          Editions cannot be created for a past year, and a date cannot be moved backwards.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Input label="Edition name" error={formState.errors.name?.message} {...register("name")} />
          <Input
            label="Year"
            type="number"
            min={new Date().getFullYear()}
            error={formState.errors.year?.message}
            {...register("year", { valueAsNumber: true })}
          />
          <Input label="Slug" hint="Lowercase words joined by hyphens" error={formState.errors.slug?.message} {...register("slug")} />
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-md text-ink-900">Registration</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Fee (₦)"
            type="number"
            min={0}
            error={formState.errors.registrationFeeNaira?.message}
            {...register("registrationFeeNaira", { valueAsNumber: true })}
          />
          <Input
            label="Finalist target (N)"
            type="number"
            min={1}
            error={formState.errors.finalistTarget?.message}
            {...register("finalistTarget", { valueAsNumber: true })}
          />
          <Input
            label="Registration opens"
            type="datetime-local"
            error={formState.errors.registrationOpensAt?.message}
            {...register("registrationOpensAt")}
          />
          <Input
            label="Registration closes"
            type="datetime-local"
            error={formState.errors.registrationClosesAt?.message}
            {...register("registrationClosesAt")}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-md text-ink-900">Voting</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Voting opens"
            type="datetime-local"
            error={formState.errors.votingOpensAt?.message}
            {...register("votingOpensAt")}
          />
          <Input
            label="Voting closes"
            type="datetime-local"
            error={formState.errors.votingClosesAt?.message}
            {...register("votingClosesAt")}
          />
          <Input
            label="Minimum valid votes"
            type="number"
            min={0}
            error={formState.errors.minimumVotes?.message}
            {...register("minimumVotes", { valueAsNumber: true })}
          />
          <Input
            label="Contest date"
            type="datetime-local"
            error={formState.errors.contestDate?.message}
            {...register("contestDate")}
          />
          <Select label="Vote limit" error={formState.errors.votingMode?.message} {...register("votingMode")}>
            <option value="per_edition">One vote per phone per edition</option>
            <option value="per_contestant">One vote per phone per contestant</option>
          </Select>
          <Select label="Self-voting" error={formState.errors.selfVotingMode?.message} {...register("selfVotingMode")}>
            <option value="block_own_entry">Blocked for her own entry</option>
            <option value="allowed">Allowed</option>
            <option value="blocked">Contestants cannot vote</option>
          </Select>
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-md text-ink-900">Draw and business rules</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Select label="Draw transparency" {...register("drawTransparencyMode")}>
            <option value="committed_hash">Committed hash</option>
            <option value="live_public">Live public draw</option>
            <option value="audit_only">Audit only</option>
          </Select>
          <Select label="No one qualifies" {...register("noQualifierResolution")}>
            <option value="extend_voting">Extend voting</option>
            <option value="lower_threshold">Lower threshold</option>
            <option value="void_edition">Void edition</option>
          </Select>
          <Select label="Carried-over fee" {...register("carryOverFeeRule")}>
            <option value="pay_again">Pay again</option>
            <option value="free_entry">Free entry</option>
          </Select>
          <Select label="Threshold-drop refund" {...register("thresholdDropRefundPolicy")}>
            <option value="full_refund">Full mock refund</option>
            <option value="partial_refund">Partial mock refund</option>
            <option value="no_refund">No refund</option>
          </Select>
        </div>
        <label className="mt-4 flex items-center gap-2 text-body text-ink-900">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-line text-accent-strong focus:ring-gold-500"
            {...register("isCurrent")}
          />
          This is the current edition
        </label>
      </Card>
    </fieldset>
  );
}
