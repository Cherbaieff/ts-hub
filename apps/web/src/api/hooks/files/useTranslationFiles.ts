import { useTranslationFilesControllerFindAll } from "@/api/generated/endpoints";

export const useTranslationFiles = (slug: string, enabled = true) => {
  return useTranslationFilesControllerFindAll(slug, { query: { enabled } });
};
