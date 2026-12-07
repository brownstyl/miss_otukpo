import { z } from "zod";
import { normalizePhone } from "@/lib/phone";

export const PhoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Enter your phone number")
    .refine((value) => normalizePhone(value) !== null, "Enter a valid Nigerian phone number"),
});

export const OtpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export type PhoneFormValues = z.infer<typeof PhoneSchema>;
export type OtpFormValues = z.infer<typeof OtpSchema>;
