import { useSearchParams } from "react-router-dom";
import type { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { resolveSelectedLocale } from "@/lib/locales";

export const useSelectedLocale = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLocale = resolveSelectedLocale(searchParams.get("lang"));

  const handleLocaleChange = (locale: TranslationValueResponseDtoLocale) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("lang", locale);
        return next;
      },
      { replace: true },
    );
  };

  return { selectedLocale, handleLocaleChange };
};
