import { z } from "zod";

const currentYear = new Date().getFullYear();
const dateFields = [
  "registrationOpensAt",
  "registrationClosesAt",
  "votingOpensAt",
  "votingClosesAt",
  "contestDate",
] as const;

export const EditionFormSchema = z
  .object({
    name: z.string().trim().min(2, "Enter the edition name").max(80),
    year: z.coerce
      .number()
      .int("Enter a year")
      .min(currentYear, "Edition year cannot be in the past")
      .max(2100),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens"),
    registrationFeeNaira: z.coerce
      .number({ invalid_type_error: "Enter the fee" })
      .min(0, "Fee cannot be negative")
      .max(1_000_000),
    registrationOpensAt: z.string().min(1, "Choose the registration open date"),
    registrationClosesAt: z.string().min(1, "Choose the registration close date"),
    finalistTarget: z.coerce.number().int().min(1, "At least one finalist").max(100),
    votingOpensAt: z.string().min(1, "Choose the voting open date"),
    votingClosesAt: z.string().min(1, "Choose the voting close date"),
    minimumVotes: z.coerce.number().int().min(0, "Threshold cannot be negative"),
    contestDate: z.string().min(1, "Choose the contest date"),
    votingMode: z.enum(["per_edition", "per_contestant"]),
    selfVotingMode: z.enum(["allowed", "block_own_entry", "blocked"]),
    drawTransparencyMode: z.enum(["committed_hash", "live_public", "audit_only"]),
    noQualifierResolution: z.enum(["lower_threshold", "extend_voting", "void_edition"]),
    carryOverFeeRule: z.enum(["pay_again", "free_entry"]),
    thresholdDropRefundPolicy: z.enum(["full_refund", "partial_refund", "no_refund"]),
    isCurrent: z.boolean(),
  })
  .superRefine((values, ctx) => {
    dateFields.forEach((field) => {
      if (Number.isNaN(Date.parse(values[field]))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message: "Choose a valid date and time",
        });
      }
    });
    if (Date.parse(values.registrationClosesAt) <= Date.parse(values.registrationOpensAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["registrationClosesAt"],
        message: "Registration must close after it opens",
      });
    }
    if (Date.parse(values.votingClosesAt) <= Date.parse(values.votingOpensAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["votingClosesAt"],
        message: "Voting must close after it opens",
      });
    }
  });

export type EditionFormValues = z.infer<typeof EditionFormSchema>;
