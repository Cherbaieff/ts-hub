import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslationKeys } from "@/api/hooks/keys";
import type { TranslationKeyResponseDto } from "@/api/generated/models";
import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { BaseTable } from "@/components/BaseComponents/BaseTable";
import { TranslationKeyForm } from "@/components/forms/TranslationKeyForm";
import { Input } from "@/components/ui/input";
import {
  buildTranslationsTableData,
  getTranslationsTableColumns,
} from "../../helpers/table-translation-keys-config";
import { useProjectOutletContext } from "../../hooks/useProjectOutletContext";
import { useFileHasTranslationKeys } from "../../hooks/useFileHasTranslationKeys";
import { useHighlightedTranslationKey } from "../../hooks/useHighlightedTranslationKey";
import { useSelectedTranslationFile } from "../../hooks/useSelectedTranslationFile";
import { useTranslationSearch } from "../../hooks/useTranslationSearch";
import { useSelectedLocale } from "../../hooks/useSelectedLocale";
import { usePaginationParams } from "../../hooks/usePaginationParams";

export function ProjectTranslationsTab() {
  const { project, files, isFilesLoading } = useProjectOutletContext();
  const [searchParams] = useSearchParams();

  const { selectedFileId, fileOptions, handleFileChange } =
    useSelectedTranslationFile(files);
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

  const [editingKey, setEditingKey] = useState<TranslationKeyResponseDto | null>(
    null,
  );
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

  const selectedFile = files?.find(
    (file) => String(file.id) === selectedFileId,
  );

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
        <BaseSelect
          className="w-56"
          value={selectedFileId}
          onValueChange={handleFileChange}
          options={fileOptions}
          placeholder={isFilesLoading ? "Loading files..." : "Select a file"}
        />
        <Input
          className="w-64"
          placeholder="Search by key path…"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          disabled={isSearchDisabled}
        />
      </div>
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
