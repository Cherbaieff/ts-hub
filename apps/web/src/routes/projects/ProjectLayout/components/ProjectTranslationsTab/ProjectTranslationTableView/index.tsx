import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslationKeys } from "@/api/hooks/keys";
import type { TranslationKeyResponseDto } from "@/api/generated/models";
import { BaseTable } from "@/components/BaseComponents/BaseTable";
import { TranslationKeyForm } from "@/components/forms/TranslationKeyForm";
import { Input } from "@/components/ui/input";
import {
  buildTranslationsTableData,
  getTranslationsTableColumns,
} from "../../../helpers/table-translation-keys-config";
import { useFileHasTranslationKeys } from "../../../hooks/useFileHasTranslationKeys";
import { useHighlightedTranslationKey } from "../../../hooks/useHighlightedTranslationKey";
import { useSelectedLocale } from "../../../hooks/useSelectedLocale";
import { useTranslationSearch } from "../../../hooks/useTranslationSearch";
import { usePaginationParams } from "../../../hooks/usePaginationParams";
import type { ProjectTranslationsViewProps } from "../types";

export function ProjectTranslationTableView({
  project,
  isFilesLoading,
  selectedFileId,
  selectedFile,
  fileSelect,
  viewToggle,
  exportButton,
  fileStatusStrip,
}: ProjectTranslationsViewProps) {
  const [searchParams] = useSearchParams();

  const { searchInput, setSearchInput, search } = useTranslationSearch();
  const { selectedLocale, handleLocaleChange } = useSelectedLocale();
  const { hasKeys, isLoading: isHasKeysLoading } =
    useFileHasTranslationKeys(selectedFileId);

  const page = Number(searchParams.get("page")) || 1;

  const { data: translationKeys, isLoading: isTranslationKeysLoading } =
    useTranslationKeys(Number(selectedFileId), selectedFileId !== null, {
      search,
      page,
    });

  const { handlePageChange } = usePaginationParams(
    page,
    translationKeys?.meta.totalPages,
  );

  const highlightedKeyId = useHighlightedTranslationKey(
    translationKeys?.data,
    !isFilesLoading && selectedFileId !== null && !isTranslationKeysLoading,
  );

  const [editingKey, setEditingKey] =
    useState<TranslationKeyResponseDto | null>(null);
  const [presetLocale, setPresetLocale] = useState<string | undefined>(
    undefined,
  );

  const handleEditKey = (key: TranslationKeyResponseDto) => {
    setPresetLocale(undefined);
    setEditingKey(key);
  };

  const handleAddLocale = (key: TranslationKeyResponseDto) => {
    setPresetLocale(selectedLocale);
    setEditingKey(key);
  };

  const handleEditModalOpenChange = (open: boolean) => {
    if (open) return;
    setEditingKey(null);
    setPresetLocale(undefined);
  };

  const isSearchDisabled =
    selectedFileId === null || isHasKeysLoading || !hasKeys;

  const rows = buildTranslationsTableData(
    translationKeys?.data,
    selectedLocale,
    {
      projectSlug: project.slug,
      fileNamespace: selectedFile?.namespace ?? "",
      highlightedKeyId: highlightedKeyId ?? undefined,
      onEdit: handleEditKey,
      onAddLocale: handleAddLocale,
    },
  );

  const emptyTableMessage = selectedFileId
    ? "No translation keys found for this file."
    : "No translation keys to show — this project has no files yet.";

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center gap-3">
        {fileSelect}
        <Input
          className="w-64"
          placeholder="Search by key path…"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          disabled={isSearchDisabled}
        />
        {exportButton}
        {viewToggle}
      </div>
      {fileStatusStrip}
      <BaseTable
        tableHeaderProps={{
          columns: getTranslationsTableColumns(
            selectedLocale,
            handleLocaleChange,
          ),
        }}
        tableBodyProps={{
          rows,
          isLoading: isTranslationKeysLoading,
          emptyMessage: emptyTableMessage,
        }}
        pagination={
          translationKeys?.meta && translationKeys.meta.total > 0
            ? {
                page,
                totalPages: translationKeys.meta.totalPages,
                onPageChange: handlePageChange,
              }
            : undefined
        }
      />

      <TranslationKeyForm
        slug={project.slug}
        editKey={editingKey ?? undefined}
        initialTranslationLocale={presetLocale}
        open={editingKey !== null}
        onOpenChange={handleEditModalOpenChange}
      />
    </div>
  );
}
