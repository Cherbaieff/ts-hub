import { useTranslationJsonPreview } from "@/api/hooks/translationJson";
import { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { BaseJsonViewer } from "@/components/BaseComponents/BaseJsonViewer";
import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { SELECTABLE_TRANSLATION_LOCALES, getLocaleLabel } from "@/lib/locales";
import type { ProjectTranslationsViewProps } from "../types";

const JSON_LOCALE_OPTIONS = [
  TranslationValueResponseDtoLocale["en-US"],
  ...SELECTABLE_TRANSLATION_LOCALES,
];

export function ProjectTranslationJsonView({
  project,
  selectedFile,
  jsonLocale,
  handleJsonLocaleChange,
  fileSelect,
  viewToggle,
  exportButton,
  fileStatusStrip,
}: ProjectTranslationsViewProps) {
  const {
    data: jsonPreview,
    isLoading: isJsonPreviewLoading,
    isError: isJsonPreviewError,
    refetch: refetchJsonPreview,
  } = useTranslationJsonPreview(
    project.slug,
    selectedFile?.namespace,
    jsonLocale,
  );

  return (
    <div className="mt-8 flex h-[calc(100vh-280px)] min-h-80 flex-col space-y-4">
      <div className="flex shrink-0 items-center gap-3">
        {fileSelect}
        <BaseSelect
          className="w-48"
          value={jsonLocale}
          onValueChange={(value) =>
            handleJsonLocaleChange(
              value as (typeof JSON_LOCALE_OPTIONS)[number],
            )
          }
          options={JSON_LOCALE_OPTIONS.map((locale) => ({
            value: locale,
            label: getLocaleLabel(locale),
          }))}
        />
        {exportButton}
        {viewToggle}
      </div>
      {fileStatusStrip}
      <BaseJsonViewer
        className="min-h-0 flex-1"
        data={jsonPreview as Record<string, unknown> | undefined}
        isLoading={isJsonPreviewLoading}
        isError={isJsonPreviewError}
        onRetry={() => refetchJsonPreview()}
        namespace={selectedFile?.namespace ?? ""}
        locale={jsonLocale}
      />
    </div>
  );
}
