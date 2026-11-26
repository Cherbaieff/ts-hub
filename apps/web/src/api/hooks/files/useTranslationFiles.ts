import { useTranslationFilesControllerFindAll } from "@/api/generated/endpoints";

export const useTranslationFiles = (slug: string) => {
  return useTranslationFilesControllerFindAll(slug);
};
