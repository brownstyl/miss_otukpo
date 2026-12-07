import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^https?:\/\//i.test(value),
    "Enter a full URL starting with http",
  );

export const ProfileSchema = z.object({
  displayName: z.string().trim().min(2, "Enter a display name").max(60, "Name is too long"),
  age: z.coerce
    .number({ invalid_type_error: "Enter your age" })
    .int("Age must be a whole number")
    .min(18, "Contestants must be 18 or older")
    .max(80, "Enter a valid age"),
  location: z.string().trim().min(2, "Enter your location").max(80, "Location is too long"),
  bio: z.string().trim().min(10, "Write at least 10 characters").max(240, "Bio is too long"),
  aboutMe: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters")
    .max(800, "About me is too long"),
  instagram: optionalUrl,
  x: optionalUrl,
  facebook: optionalUrl,
  photoPlaceholders: z.array(z.string()).max(24),
});

export type ProfileFormValues = z.infer<typeof ProfileSchema>;

export interface PhotoOption {
  id: string;
  label: string;
  className: string;
}

export const PHOTO_OPTIONS: PhotoOption[] = [
  { id: "jade-gold", label: "Jade & gold", className: "from-forest-700 via-forest-100 to-gold-300" },
  { id: "forest-sand", label: "Forest & sand", className: "from-forest-900 via-warning/50 to-ivory-100" },
  { id: "emerald-ivory", label: "Emerald & ivory", className: "from-success via-forest-100 to-ivory-50" },
  { id: "gold-forest", label: "Gold & forest", className: "from-gold-500 via-warning/60 to-forest-900" },
  { id: "emerald-gold", label: "Emerald & gold", className: "from-success via-gold-300 to-gold-500" },
  { id: "ivory-forest", label: "Ivory & forest", className: "from-ivory-100 via-forest-100 to-forest-900" },
];
