import { keepPreviousData } from "@tanstack/react-query";
import { useTranslationFileKeysControllerFindAll } from "@/api/generated/endpoints";
import type { TranslationFileKeysControllerFindAllParams } from "@/api/generated/models";

export const useTranslationKeys = (
  translationFileId: number,
  enabled: boolean,
  params?: TranslationFileKeysControllerFindAllParams,
) => {
  return useTranslationFileKeysControllerFindAll(translationFileId, params, {
    query: { enabled, placeholderData: keepPreviousData },
  });
};
