import { z } from "zod";

export const NoQualifierSchema = z
  .object({
    resolution: z.enum(["lower_threshold", "extend_voting", "void_edition"]),
    reason: z.string().trim().min(10, "Provide a reason of at least 10 characters"),
    newThreshold: z.string().trim().optional(),
    newVotingClosesAt: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.resolution === "lower_threshold") {
      const parsed = Number(values.newThreshold);
      if (!values.newThreshold || !Number.isFinite(parsed) || parsed < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["newThreshold"],
          message: "Enter a threshold of 0 or more",
        });
      }
    }
    if (values.resolution === "extend_voting") {
      if (
        !values.newVotingClosesAt ||
        Date.parse(values.newVotingClosesAt) <= Date.now()
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["newVotingClosesAt"],
          message: "Choose a future voting close date",
        });
      }
    }
  });

export type NoQualifierFormValues = z.infer<typeof NoQualifierSchema>;
