import { z } from "zod";

export const schema = z.object({
  namespace: z
    .string()
    .trim()
    .min(2, "Minimum 2 characters required")
    .regex(/^[^\d\s]+$/, "Digits and spaces are not allowed"),
});

export type TranslationFileFormValues = z.infer<typeof schema>;
