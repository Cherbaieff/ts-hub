import { useTranslationFilesControllerFindOne } from "@/api/generated/endpoints";

export const useTranslationFile = (slug: string, namespace: string) => {
  return useTranslationFilesControllerFindOne(slug, namespace);
};
