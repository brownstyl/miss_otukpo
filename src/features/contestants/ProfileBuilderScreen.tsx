import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { useToast } from "@/components/ui/toastContext";
import { ProfileFormFields } from "@/features/contestants/ProfileFormFields";
import {
  ProfileSchema,
  type ProfileFormValues,
} from "@/features/contestants/profileSchema";
import { useMyProfile } from "@/features/contestants/useMyProfile";
import { nowIso } from "@/lib/dates";
import type { ProfileInput } from "@/types/inputs";

function toInput(values: ProfileFormValues): ProfileInput {
  return {
    displayName: values.displayName.trim(),
    age: values.age,
    location: values.location.trim(),
    bio: values.bio.trim(),
    aboutMe: values.aboutMe.trim(),
    photoPlaceholders: values.photoPlaceholders,
    socials: {
      instagram: values.instagram.trim() || undefined,
      x: values.x.trim() || undefined,
      facebook: values.facebook.trim() || undefined,
    },
  };
}

export function ProfileBuilderScreen({ userId }: { userId: string }) {
  const { profile, edition, registration, loading, saving, error, reload, save } =
    useMyProfile(userId);
  const { toast } = useToast();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      displayName: "",
      age: 18,
      location: "",
      bio: "",
      aboutMe: "",
      instagram: "",
      x: "",
      facebook: "",
      photoPlaceholders: [],
    },
  });
  const { formState, reset } = form;
  const selectedPhotos =
    useWatch({ control: form.control, name: "photoPlaceholders" }) ?? [];

  useEffect(() => {
    if (!profile) return;
    reset({
      displayName: profile.displayName,
      age: profile.age,
      location: profile.location,
      bio: profile.bio,
      aboutMe: profile.aboutMe,
      instagram: profile.socials.instagram ?? "",
      x: profile.socials.x ?? "",
      facebook: profile.socials.facebook ?? "",
      photoPlaceholders: profile.photoPlaceholders,
    });
  }, [profile, reset]);

  if (loading) return <PageSkeleton cards={3} />;
  if (error) {
    return (
      <Container className="py-10">
        <ErrorState description={error} onRetry={reload} />
      </Container>
    );
  }
  if (!profile) {
    return (
      <Container className="py-10">
        <ErrorState description="Your contestant profile could not be found." onRetry={reload} />
      </Container>
    );
  }

  const locked =
    edition !== null &&
    registration !== null &&
    !(
      edition.status === "draft" ||
      (edition.status === "registration_open" &&
        Date.parse(nowIso()) < Date.parse(edition.registrationClosesAt))
    );

  const handleDraft = async () => {
    const values = form.getValues();
    const age = Number.isFinite(values.age) ? values.age : 18;
    try {
      await save(toInput({ ...values, age }), false);
      toast({ title: "Draft saved", description: "Your profile is not public yet.", variant: "success" });
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "Could not save your profile.",
      });
    }
  };

  const handlePublish = form.handleSubmit(async (values) => {
    try {
      await save(toInput(values), true);
      toast({
        title: "Profile published",
        description: "Your profile is now available to the public gallery.",
        variant: "success",
      });
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "Could not publish your profile.",
      });
    }
  });

  const togglePhoto = (id: string) => {
    form.setValue(
      "photoPlaceholders",
      selectedPhotos.includes(id)
        ? selectedPhotos.filter((value) => value !== id)
        : [...selectedPhotos, id],
      { shouldDirty: true },
    );
  };

  return (
    <Container className="max-w-4xl py-4">
      <PageHeader
        eyebrow="Contestant profile"
        title="My profile"
        description="Build the profile voters will see. Save a draft at any time, then publish when it is ready."
        actions={
          <Badge variant={profile.isPublished ? "success" : "warning"} dot>
            {profile.isPublished ? "Published" : "Draft"}
          </Badge>
        }
      />

      {locked ? (
        <div className="mt-6 rounded-control border border-warning/30 bg-warning/10 p-4 text-body text-ink-900">
          Registration has closed for the current edition, so profile editing is locked. Your
          published profile and standing remain visible.
        </div>
      ) : null}

      <form className="mt-6 flex flex-col gap-6" noValidate onSubmit={(event) => event.preventDefault()}>
        <ProfileFormFields
          form={form}
          selectedPhotos={selectedPhotos}
          onTogglePhoto={togglePhoto}
          disabled={locked || saving}
        />

        {formState.errors.root?.message ? (
          <p role="alert" className="text-caption font-medium text-danger-ink">
            {formState.errors.root.message}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="outline" disabled={locked || saving} onClick={() => void handleDraft()}>
            Save draft
          </Button>
          <Button type="button" isLoading={saving} disabled={locked} onClick={() => void handlePublish()}>
            Publish profile
          </Button>
        </div>
      </form>
    </Container>
  );
}
