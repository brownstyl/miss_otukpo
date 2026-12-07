import type { UseFormReturn } from "react-hook-form";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { PhotoPlaceholderPicker } from "@/features/contestants/PhotoPlaceholderPicker";
import type { ProfileFormValues } from "@/features/contestants/profileSchema";

export function ProfileFormFields({
  form,
  selectedPhotos,
  onTogglePhoto,
  disabled,
}: {
  form: UseFormReturn<ProfileFormValues>;
  selectedPhotos: string[];
  onTogglePhoto: (id: string) => void;
  disabled: boolean;
}) {
  const { formState } = form;

  return (
    <fieldset disabled={disabled} className="flex flex-col gap-6 disabled:opacity-70">
      <Card>
        <h2 className="text-heading-md text-ink-900">Basics</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Display name"
            error={formState.errors.displayName?.message}
            {...form.register("displayName")}
          />
          <Input
            label="Age"
            type="number"
            min={18}
            error={formState.errors.age?.message}
            {...form.register("age", { valueAsNumber: true })}
          />
          <Input
            label="Location"
            containerClassName="sm:col-span-2"
            error={formState.errors.location?.message}
            {...form.register("location")}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-md text-ink-900">About you</h2>
        <div className="mt-4 flex flex-col gap-4">
          <Textarea
            label="Short bio"
            hint="One or two lines for your card."
            error={formState.errors.bio?.message}
            {...form.register("bio")}
          />
          <Textarea
            label="About me"
            hint="A few sentences about you, your interests, and your campaign."
            error={formState.errors.aboutMe?.message}
            {...form.register("aboutMe")}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-md text-ink-900">Photos</h2>
        <p className="mt-1 text-caption text-ink-600">
          Placeholder styles only. Image upload is future work; no real photos are used in the
          prototype.
        </p>
        <div className="mt-4">
          <PhotoPlaceholderPicker
            selected={selectedPhotos}
            onToggle={onTogglePhoto}
            disabled={disabled}
          />
        </div>
      </Card>

      <Card>
        <h2 className="text-heading-md text-ink-900">Social links (optional)</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Input
            label="Instagram"
            error={formState.errors.instagram?.message}
            {...form.register("instagram")}
          />
          <Input label="X" error={formState.errors.x?.message} {...form.register("x")} />
          <Input
            label="Facebook"
            error={formState.errors.facebook?.message}
            {...form.register("facebook")}
          />
        </div>
      </Card>
    </fieldset>
  );
}
