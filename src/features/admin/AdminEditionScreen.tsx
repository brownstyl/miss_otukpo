import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Button } from "@/components/ui/Button";
import { EditionStatusBadge } from "@/components/ui/EditionStatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useToast } from "@/components/ui/toastContext";
import { DrawCommitmentPanel } from "@/features/admin/DrawCommitmentPanel";
import { EditionFormFields } from "@/features/admin/EditionFormFields";
import { EditionFormSchema, type EditionFormValues } from "@/features/admin/editionSchema";
import { useAdminEdition } from "@/features/admin/useAdminEdition";
import { toDateTimeInput } from "@/lib/dates";
import type { EditionInput } from "@/types/inputs";

export function AdminEditionScreen({ actorId }: { actorId: string }) {
  const { edition, loading, saving, error, reload, save, publishCommitment } =
    useAdminEdition(actorId);
  const { toast } = useToast();
  const form = useForm<EditionFormValues>({
    resolver: zodResolver(EditionFormSchema),
    defaultValues: {
      name: "",
      year: new Date().getFullYear(),
      slug: "",
      registrationFeeNaira: 2000,
      registrationOpensAt: "",
      registrationClosesAt: "",
      finalistTarget: 10,
      votingOpensAt: "",
      votingClosesAt: "",
      minimumVotes: 20,
      contestDate: "",
      votingMode: "per_edition",
      selfVotingMode: "block_own_entry",
      drawTransparencyMode: "committed_hash",
      noQualifierResolution: "extend_voting",
      carryOverFeeRule: "pay_again",
      thresholdDropRefundPolicy: "full_refund",
      isCurrent: true,
    },
  });
  const { formState, reset } = form;

  useEffect(() => {
    if (!edition) return;
    reset({
      name: edition.name,
      year: edition.year,
      slug: edition.slug,
      registrationFeeNaira: edition.registrationFeeMinor / 100,
      registrationOpensAt: toDateTimeInput(edition.registrationOpensAt),
      registrationClosesAt: toDateTimeInput(edition.registrationClosesAt),
      finalistTarget: edition.finalistTarget,
      votingOpensAt: toDateTimeInput(edition.votingOpensAt),
      votingClosesAt: toDateTimeInput(edition.votingClosesAt),
      minimumVotes: edition.minimumVotes,
      contestDate: toDateTimeInput(edition.contestDate),
      votingMode: edition.votingMode,
      selfVotingMode: edition.selfVotingMode,
      drawTransparencyMode: edition.drawTransparencyMode,
      noQualifierResolution: edition.noQualifierResolution,
      carryOverFeeRule: edition.carryOverFeeRule,
      thresholdDropRefundPolicy: edition.thresholdDropRefundPolicy,
      isCurrent: edition.isCurrent,
    });
  }, [edition, reset]);

  if (loading) return <PageSkeleton cards={3} />;
  if (error && !edition) return <ErrorState description={error} onRetry={reload} />;
  if (!edition) {
    return (
      <EmptyState
        title="No current edition"
        description="Create an edition before editing settings."
      />
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const input: EditionInput = {
      name: values.name,
      year: values.year,
      slug: values.slug,
      currency: "NGN",
      registrationFeeMinor: Math.round(values.registrationFeeNaira * 100),
      registrationOpensAt: new Date(values.registrationOpensAt).toISOString(),
      registrationClosesAt: new Date(values.registrationClosesAt).toISOString(),
      finalistTarget: values.finalistTarget,
      votingOpensAt: new Date(values.votingOpensAt).toISOString(),
      votingClosesAt: new Date(values.votingClosesAt).toISOString(),
      minimumVotes: values.minimumVotes,
      contestDate: new Date(values.contestDate).toISOString(),
      status: edition.status,
      votingMode: values.votingMode,
      selfVotingMode: values.selfVotingMode,
      drawTransparencyMode: values.drawTransparencyMode,
      noQualifierResolution: values.noQualifierResolution,
      carryOverFeeRule: values.carryOverFeeRule,
      thresholdDropRefundPolicy: values.thresholdDropRefundPolicy,
      isCurrent: values.isCurrent,
    };
    const ok = await save(input);
    if (ok) toast({ title: "Edition saved", description: "The change is in the audit log.", variant: "success" });
  });

  const handlePublish = async () => {
    const ok = await publishCommitment();
    if (ok) toast({ title: "Commitment published", description: "The seed hash is now on the edition page.", variant: "success" });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Edition settings"
        description={`Configure ${edition.name}. Changes are validated and written to the audit log.`}
        actions={<EditionStatusBadge status={edition.status} />}
      />

      {error ? (
        <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-danger">
          {error}
        </p>
      ) : null}

      <form className="mt-6 flex flex-col gap-6" noValidate onSubmit={onSubmit}>
        <EditionFormFields form={form} disabled={saving} />
        {formState.errors.root?.message ? (
          <p role="alert" className="text-caption font-medium text-danger">
            {formState.errors.root.message}
          </p>
        ) : null}
        <div>
          <Button type="submit" isLoading={saving}>
            Save edition
          </Button>
        </div>
      </form>

      <div className="mt-6">
        <DrawCommitmentPanel
          edition={edition}
          pending={saving}
          onPublish={handlePublish}
        />
      </div>
    </div>
  );
}
