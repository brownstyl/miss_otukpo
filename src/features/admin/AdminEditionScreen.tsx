import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { useToast } from "@/components/ui/toastContext";
import { EditionAdminActions } from "@/features/admin/EditionAdminActions";
import { EditionFormFields } from "@/features/admin/EditionFormFields";
import { blankEditionValues } from "@/features/admin/editionFormDefaults";
import { EditionFormSchema, type EditionFormValues } from "@/features/admin/editionSchema";
import { useAdminEdition } from "@/features/admin/useAdminEdition";
import { toDateTimeInput } from "@/lib/dates";
import type { EditionInput } from "@/types/inputs";

export function AdminEditionScreen({ actorId }: { actorId: string }) {
  const {
    edition,
    editions,
    transitions,
    loading,
    saving,
    error,
    reload,
    selectEdition,
    save,
    create,
    publishCommitment,
    transition,
  } = useAdminEdition(actorId);
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const form = useForm<EditionFormValues>({
    resolver: zodResolver(EditionFormSchema),
    defaultValues: blankEditionValues(editions.length === 0),
  });
  const { formState, reset } = form;

  useEffect(() => {
    if (creating || !edition) return;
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
  }, [creating, edition, reset]);

  if (loading) return <PageSkeleton cards={3} />;
  if (error && !edition && editions.length === 0) {
    return <ErrorState description={error} onRetry={reload} />;
  }

  const beginCreate = () => {
    setCreating(true);
    reset(blankEditionValues(!editions.some((item) => item.isCurrent)));
  };

  const chooseEdition = (id: string) => {
    setCreating(false);
    selectEdition(id);
  };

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
      status: creating ? "draft" : edition?.status ?? "draft",
      votingMode: values.votingMode,
      selfVotingMode: values.selfVotingMode,
      drawTransparencyMode: values.drawTransparencyMode,
      noQualifierResolution: values.noQualifierResolution,
      carryOverFeeRule: values.carryOverFeeRule,
      thresholdDropRefundPolicy: values.thresholdDropRefundPolicy,
      isCurrent: values.isCurrent,
    };
    const ok = creating ? await create(input) : await save(input);
    if (ok) {
      toast({
        title: creating ? "Edition created" : "Edition saved",
        description: "The change is in the audit log.",
        variant: "success",
      });
      setCreating(false);
    }
  });

  const handlePublish = async () => {
    const ok = await publishCommitment();
    if (ok) toast({ title: "Commitment published", description: "The seed hash is now on the edition page.", variant: "success" });
  };

  const handleTransition = async (status: (typeof transitions)[number]) => {
    const ok = await transition(status);
    if (ok) toast({ title: "Edition phase changed", variant: "success" });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Edition settings"
        description={
          creating
            ? "Create a draft edition. New dates must be in the future."
            : edition
              ? `Configure ${edition.name}. Changes are validated and written to the audit log.`
              : "Create the first edition to configure the season."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={creating ? "outline" : "accent"}
              onClick={() => {
                if (creating) {
                  setCreating(false);
                  if (edition) selectEdition(edition.id);
                } else {
                  beginCreate();
                }
              }}
            >
              {creating ? "Cancel create" : "Create edition"}
            </Button>
          </div>
        }
      />

      {error ? (
        <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-danger-ink">
          {error}
        </p>
      ) : null}

      {edition || creating ? (
        <form className="mt-6 flex flex-col gap-6" noValidate onSubmit={onSubmit}>
          <EditionFormFields form={form} disabled={saving} />
          {formState.errors.root?.message ? (
            <p role="alert" className="text-caption font-medium text-danger-ink">
              {formState.errors.root.message}
            </p>
          ) : null}
          <div>
            <Button type="submit" isLoading={saving}>
              {creating ? "Create edition" : "Save edition"}
            </Button>
          </div>
        </form>
      ) : null}

      {!creating && edition ? (
        <EditionAdminActions
          edition={edition}
          editions={editions}
          transitions={transitions}
          pending={saving}
          onSelect={chooseEdition}
          onPublish={() => void handlePublish()}
          onTransition={(status) => void handleTransition(status)}
        />
      ) : null}
    </div>
  );
}
