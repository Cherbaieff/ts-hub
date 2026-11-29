import { TranslationValueResponseDtoLocale } from "@/api/generated/models";

export const LOCALE_LABELS: Record<TranslationValueResponseDtoLocale, string> =
  {
    "en-US": "English",
    "es-US": "Spanish",
    "ar-SA": "Arabic",
  };

export const LOCALE_SHORT_CODES: Record<
  TranslationValueResponseDtoLocale,
  string
> = {
  "en-US": "EN",
  "es-US": "ES",
  "ar-SA": "AR",
};

export const ALL_TRANSLATION_LOCALES: TranslationValueResponseDtoLocale[] =
  Object.values(TranslationValueResponseDtoLocale);

export const SELECTABLE_TRANSLATION_LOCALES: TranslationValueResponseDtoLocale[] =
  Object.values(TranslationValueResponseDtoLocale).filter(
    (locale) => locale !== TranslationValueResponseDtoLocale["en-US"],
  );

export const getLocaleLabel = (locale: TranslationValueResponseDtoLocale) =>
  `${LOCALE_LABELS[locale]} (${locale})`;

export const resolveSelectedLocale = (
  value: string | null,
): TranslationValueResponseDtoLocale =>
  value &&
  SELECTABLE_TRANSLATION_LOCALES.includes(
    value as TranslationValueResponseDtoLocale,
  )
    ? (value as TranslationValueResponseDtoLocale)
    : SELECTABLE_TRANSLATION_LOCALES[0];

export const resolveJsonPreviewLocale = (
  value: string | null,
): TranslationValueResponseDtoLocale =>
  value &&
  ALL_TRANSLATION_LOCALES.includes(value as TranslationValueResponseDtoLocale)
    ? (value as TranslationValueResponseDtoLocale)
    : TranslationValueResponseDtoLocale["en-US"];
