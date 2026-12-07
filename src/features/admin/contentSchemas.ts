import { z } from "zod";

export const NewsFormSchema = z.object({
  title: z.string().trim().min(3, "Enter a title").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens"),
  excerpt: z.string().trim().min(10, "Write at least 10 characters").max(240),
  body: z.string().trim().min(20, "Write at least 20 characters"),
  status: z.enum(["draft", "published"]),
});

export const FounderFormSchema = z.object({
  name: z.string().trim().min(2, "Enter the founder name").max(80),
  title: z.string().trim().min(2, "Enter the founder title").max(120),
  bio: z.string().trim().min(20, "Write at least 20 characters"),
  photoUrl: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), "Enter a full URL"),
  instagram: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), "Enter a full URL"),
  x: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), "Enter a full URL"),
  facebook: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), "Enter a full URL"),
  linkedin: z
    .string()
    .trim()
    .refine((value) => value === "" || /^https?:\/\//i.test(value), "Enter a full URL"),
});

export type NewsFormValues = z.infer<typeof NewsFormSchema>;
export type FounderFormValues = z.infer<typeof FounderFormSchema>;
