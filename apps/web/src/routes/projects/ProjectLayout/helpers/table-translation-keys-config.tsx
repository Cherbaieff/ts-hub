import { Check, ChevronDown } from "lucide-react";
import type { TranslationKeyResponseDto } from "@/api/generated/models";
import { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { BaseDropdownMenu } from "@/components/BaseComponents/BaseDropdownMenu";
import { buildTableData } from "@/components/BaseComponents/BaseTable/buildTableData";
import type { BaseTableColumn } from "@/components/BaseComponents/BaseTable/types";
import { RichTextPreview } from "@/components/BaseComponents/RichTextField/RichTextPreview";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  ALL_TRANSLATION_LOCALES,
  getLocaleLabel,
  LOCALE_LABELS,
  LOCALE_SHORT_CODES,
  SELECTABLE_TRANSLATION_LOCALES,
} from "@/lib/locales";
import { TranslationRowActions } from "../components/ProjectTranslationsTab/TranslationRowActions";

export type TranslationsTableActions = {
  projectSlug: string;
  fileNamespace: string;
  highlightedKeyId?: number;
  onEdit: (key: TranslationKeyResponseDto) => void;
  onAddLocale: (key: TranslationKeyResponseDto) => void;
};

const renderLanguageColumnHeader = (
  selectedLocale: TranslationValueResponseDtoLocale,
  onLocaleChange: (locale: TranslationValueResponseDtoLocale) => void,
) => (
  <BaseDropdownMenu
    trigger={
      <Button
        variant="ghost"
        size="sm"
        className="h-auto gap-1 p-0 text-md font-bold hover:bg-transparent"
      >
        {getLocaleLabel(selectedLocale)}
        <ChevronDown className="size-3.5" />
      </Button>
    }
    contentClassName="min-w-44"
  >
    {SELECTABLE_TRANSLATION_LOCALES.map((locale) => (
      <DropdownMenuItem
        key={locale}
        onClick={() => onLocaleChange(locale)}
        className="relative py-2 pr-8 pl-2.5"
      >
        {getLocaleLabel(locale)}
        {locale === selectedLocale && (
          <Check className="absolute right-2 size-4" />
        )}
      </DropdownMenuItem>
    ))}
  </BaseDropdownMenu>
);

export const getTranslationsTableColumns = (
  selectedLocale: TranslationValueResponseDtoLocale,
  onLocaleChange: (locale: TranslationValueResponseDtoLocale) => void,
): BaseTableColumn[] => [
  { id: "keyPath", text: "Key Path" },
  { id: "englishSource", text: "English · Source" },
  {
    id: "selectedLanguage",
    text: "",
    icon: renderLanguageColumnHeader(selectedLocale, onLocaleChange),
  },
  { id: "languages", text: "Languages" },
  { id: "actions", text: "Actions", align: "right" },
];

export const getTranslationText = (
  key: TranslationKeyResponseDto,
  locale: TranslationValueResponseDtoLocale,
) => key.translationValues.find((value) => value.locale === locale)?.text;

const WRAPPED_CELL_CLASS = "whitespace-normal align-top";
const RICH_TEXT_CONTENT_CLASS = "line-clamp-3 max-w-[280px] text-sm";

export const buildTranslationsTableData = (
  keys: TranslationKeyResponseDto[] = [],
  selectedLocale: TranslationValueResponseDtoLocale,
  actions: TranslationsTableActions,
) =>
  buildTableData(keys, {
    getId: (key) => key.id,
    getRowClassName: (key) =>
      key.id === actions.highlightedKeyId
        ? "bg-amber-500/10 ring-1 ring-inset ring-amber-500/40"
        : undefined,
    getCells: (key) => {
      const englishText = getTranslationText(
        key,
        TranslationValueResponseDtoLocale["en-US"],
      );
      const selectedText = getTranslationText(key, selectedLocale);

      return [
        {
          className: WRAPPED_CELL_CLASS,
          content: (
            <span
              className={`${RICH_TEXT_CONTENT_CLASS} font-mono text-xs text-foreground`}
            >
              {key.path.join(" › ")}
            </span>
          ),
        },
        {
          className: WRAPPED_CELL_CLASS,
          content: (
            <div className={RICH_TEXT_CONTENT_CLASS}>
              {englishText ? <RichTextPreview value={englishText} /> : "—"}
            </div>
          ),
        },
        {
          className: WRAPPED_CELL_CLASS,
          content: selectedText ? (
            <div className={RICH_TEXT_CONTENT_CLASS}>
              <RichTextPreview value={selectedText} />
            </div>
          ) : (
            <Button
              variant="destructive"
              size="sm"
              className="border border-dashed border-destructive/50"
              onClick={() => actions.onAddLocale(key)}
            >
              + Add {LOCALE_LABELS[selectedLocale]}
            </Button>
          ),
        },
        {
          content: (
            <div className="flex flex-col gap-1">
              {ALL_TRANSLATION_LOCALES.map((locale) => {
                const hasValue = key.translationValues.some(
                  (value) => value.locale === locale,
                );

                return (
                  <span
                    key={locale}
                    className={`inline-flex w-fit items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-xs ${
                      hasValue
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {LOCALE_SHORT_CODES[locale]}
                    {hasValue ? <Check className="size-3" /> : <span>—</span>}
                  </span>
                );
              })}
            </div>
          ),
        },
        {
          align: "right",
          content: (
            <TranslationRowActions
              projectSlug={actions.projectSlug}
              fileNamespace={actions.fileNamespace}
              translationKey={key}
              selectedLocale={selectedLocale}
              onEdit={() => actions.onEdit(key)}
            />
          ),
        },
      ];
    },
  });
