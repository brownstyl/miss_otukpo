import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/toastContext";
import {
  FounderFormSchema,
  type FounderFormValues,
} from "@/features/admin/contentSchemas";
import type { FounderInput } from "@/types/inputs";
import type { FounderProfile } from "@/types/models";

export function FounderEditor({
  founder,
  saving,
  onSave,
  onDirtyChange,
}: {
  founder: FounderProfile;
  saving: boolean;
  onSave: (input: FounderInput) => Promise<boolean>;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const { toast } = useToast();
  const form = useForm<FounderFormValues>({
    resolver: zodResolver(FounderFormSchema),
    defaultValues: {
      name: "",
      title: "",
      bio: "",
      photoUrl: "",
      instagram: "",
      x: "",
      facebook: "",
      linkedin: "",
    },
  });
  const { formState, reset } = form;

  useEffect(() => {
    reset({
      name: founder.name,
      title: founder.title,
      bio: founder.bio,
      photoUrl: founder.photoUrl ?? "",
      instagram: founder.socials.instagram ?? "",
      x: founder.socials.x ?? "",
      facebook: founder.socials.facebook ?? "",
      linkedin: founder.socials.linkedin ?? "",
    });
  }, [founder, reset]);

  useEffect(() => {
    onDirtyChange(formState.isDirty);
  }, [formState.isDirty, onDirtyChange]);

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await onSave({
      name: values.name,
      title: values.title,
      bio: values.bio,
      photoUrl: values.photoUrl.trim() || null,
      socials: {
        instagram: values.instagram.trim() || undefined,
        x: values.x.trim() || undefined,
        facebook: values.facebook.trim() || undefined,
        linkedin: values.linkedin.trim() || undefined,
      },
    });
    if (ok) toast({ title: "Founder profile saved", variant: "success" });
  });

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-heading-md text-ink-900">Founder profile</h3>
        {founder.isPlaceholder ? <Badge variant="gold">Content placeholder</Badge> : null}
      </div>
      <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" error={formState.errors.name?.message} {...form.register("name")} />
          <Input label="Title" error={formState.errors.title?.message} {...form.register("title")} />
        </div>
        <Input
          label="Photo URL (optional)"
          hint="Image upload is future work; leave blank for the initials placeholder."
          error={formState.errors.photoUrl?.message}
          {...form.register("photoUrl")}
        />
        <Textarea label="Biography" className="min-h-40" error={formState.errors.bio?.message} {...form.register("bio")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Instagram" error={formState.errors.instagram?.message} {...form.register("instagram")} />
          <Input label="X" error={formState.errors.x?.message} {...form.register("x")} />
          <Input label="Facebook" error={formState.errors.facebook?.message} {...form.register("facebook")} />
          <Input label="LinkedIn" error={formState.errors.linkedin?.message} {...form.register("linkedin")} />
        </div>
        <div>
          <Button type="submit" isLoading={saving}>
            Save founder profile
          </Button>
        </div>
      </form>
    </Card>
  );
}
