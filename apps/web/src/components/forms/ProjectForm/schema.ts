import { z } from "zod";

export const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Minimum 2 characters required")
    .regex(/^[a-zA-Z\s]+$/, "Only letters and spaces are allowed"),

  slug: z
    .string()
    .min(2, "Minimum 2 characters required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Only lowercase letters, numbers and hyphens are allowed",
    ),

  description: z.string().trim().optional(),
});

export type ProjectFormValues = z.infer<typeof schema>;
