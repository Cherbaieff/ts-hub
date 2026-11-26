import { z } from "zod";

const baseShape = {
  translationFileId: z.string(),
  sameAsEnglish: z.boolean(),
  keyPath: z.string().optional(),
  englishText: z.string(),
  translationLocale: z.string(),
  translationText: z.string().optional(),
};

export const createKeySchema = z.object({
  ...baseShape,
  translationFileId: z.string().min(1, "File is required"),
  englishText: z.string().trim().min(1, "English text is required"),
});

export const addTranslationSchema = z.object({
  ...baseShape,
  translationText: z.string().trim().min(1, "Translation text is required"),
});

export type TranslationKeyFormValues = z.infer<typeof createKeySchema>;
