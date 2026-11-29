import { useSearchParams } from "react-router-dom";
import type { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { resolveJsonPreviewLocale } from "@/lib/locales";

export const useJsonPreviewLocale = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const jsonLocale = resolveJsonPreviewLocale(searchParams.get("jsonLang"));

  const handleJsonLocaleChange = (locale: TranslationValueResponseDtoLocale) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("jsonLang", locale);
        return next;
      },
      { replace: true },
    );
  };

  return { jsonLocale, handleJsonLocaleChange };
};
