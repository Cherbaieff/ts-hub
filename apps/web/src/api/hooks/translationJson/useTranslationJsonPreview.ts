import { keepPreviousData } from "@tanstack/react-query";
import { useTranslationJsonControllerPreviewTranslationJson } from "@/api/generated/endpoints";
import type { TranslationValueResponseDtoLocale } from "@/api/generated/models";

export const useTranslationJsonPreview = (
  slug: string,
  namespace: string | undefined,
  locale: TranslationValueResponseDtoLocale,
) => {
  return useTranslationJsonControllerPreviewTranslationJson(
    slug,
    namespace ?? "",
    { locale },
    { query: { enabled: Boolean(namespace), placeholderData: keepPreviousData } },
  );
};
