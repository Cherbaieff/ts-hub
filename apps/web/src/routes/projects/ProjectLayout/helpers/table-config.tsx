import { Check, ChevronDown } from "lucide-react";
import type {
  TranslationFileResponseDto,
  TranslationKeyResponseDto,
} from "@/api/generated/models";
import { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { BaseActionsDropdown } from "@/components/BaseComponents/BaseActionsDropdown";
import { buildTableData } from "@/components/BaseComponents/BaseTable/buildTableData";
import type { BaseTableColumn } from "@/components/BaseComponents/BaseTable/types";
import { RichTextPreview } from "@/components/BaseComponents/RichTextField/RichTextPreview";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { formatDate } from "@/lib/dates";
import {
  ALL_TRANSLATION_LOCALES,
  getLocaleLabel,
  LOCALE_LABELS,
  LOCALE_SHORT_CODES,
  SELECTABLE_TRANSLATION_LOCALES,
} from "@/lib/locales";

export type FilesTableActions = {
  onRename: (file: TranslationFileResponseDto) => void;
  onDelete: (file: TranslationFileResponseDto) => void;
  deletingNamespace?: string;
};

export const filesTableColumns: BaseTableColumn[] = [
  { id: "namespace", text: "Namespace" },
  { id: "keys", text: "Keys" },
  { id: "created", text: "Created" },
  { id: "updated", text: "Updated" },
  { id: "actions", text: "Actions", align: "right" },
];

export const buildFilesTableData = (
  files: TranslationFileResponseDto[] = [],
  actions: FilesTableActions,
) =>
  buildTableData(files, {
    getId: (file) => file.id,
    getRowClassName: (file) =>
      file.namespace === actions.deletingNamespace
        ? "pointer-events-none opacity-50"
        : undefined,
    getCells: (file) => [
      {
        content: (
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            {file.namespace}
          </code>
        ),
      },
      { text: "—" },
      { text: formatDate(file.createdAt) },
      { text: formatDate(file.updatedAt) },
      {
        align: "right",
        content:
          file.namespace === actions.deletingNamespace ? (
            <Spinner className="ml-auto" />
          ) : (
            <BaseActionsDropdown
              actions={[
                {
                  dropdownText: "Open Keys",
                  dropdownHandler: () => {},
                },
                {
                  dropdownText: "Rename File",
                  dropdownHandler: () => actions.onRename(file),
                  includeSeparator: true,
                },
                {
                  dropdownText: "Delete",
                  dropdownHandler: () => actions.onDelete(file),
                  variant: "destructive",
                },
              ]}
            />
          ),
      },
    ],
  });

export type TranslationsTableActions = {
  onEdit: (key: TranslationKeyResponseDto) => void;
  onDelete: (key: TranslationKeyResponseDto) => void;
};

const renderLanguageColumnHeader = (
  selectedLocale: TranslationValueResponseDtoLocale,
  onLocaleChange: (locale: TranslationValueResponseDtoLocale) => void,
) => (
  <DropdownMenu>
    <DropdownMenuTrigger
      render={
        <Button
          variant="ghost"
          size="sm"
          className="h-auto gap-1 p-0 text-md font-bold hover:bg-transparent"
        >
          {getLocaleLabel(selectedLocale)}
          <ChevronDown className="size-3.5" />
        </Button>
      }
    />
    <DropdownMenuContent>
      {SELECTABLE_TRANSLATION_LOCALES.map((locale) => (
        <DropdownMenuItem key={locale} onClick={() => onLocaleChange(locale)}>
          {getLocaleLabel(locale)}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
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

const getTranslationText = (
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
              onClick={() => {}}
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
            <BaseActionsDropdown
              actions={[
                {
                  dropdownText: "Edit",
                  dropdownHandler: () => actions.onEdit(key),
                },
                {
                  dropdownText: "Delete",
                  dropdownHandler: () => actions.onDelete(key),
                  variant: "destructive",
                },
              ]}
            />
          ),
        },
      ];
    },
  });
