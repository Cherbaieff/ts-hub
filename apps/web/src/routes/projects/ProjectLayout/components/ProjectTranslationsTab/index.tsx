import { useSearchParams } from "react-router-dom";
import { useTranslationKeys } from "@/api/hooks/keys";
import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { BaseTable } from "@/components/BaseComponents/BaseTable";
import { Input } from "@/components/ui/input";
import {
  buildTranslationsTableData,
  getTranslationsTableColumns,
} from "../../helpers/table-config";
import { useProjectOutletContext } from "../../hooks/useProjectOutletContext";
import { useFileHasTranslationKeys } from "../../hooks/useFileHasTranslationKeys";
import { useSelectedTranslationFile } from "../../hooks/useSelectedTranslationFile";
import { useTranslationSearch } from "../../hooks/useTranslationSearch";
import { useSelectedLocale } from "../../hooks/useSelectedLocale";

export function ProjectTranslationsTab() {
  const { files, isFilesLoading } = useProjectOutletContext();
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

  const isSearchDisabled =
    selectedFileId === null || isHasKeysLoading || !hasKeys;

  const rows = buildTranslationsTableData(
    translationKeys?.data,
    selectedLocale,
    {
      onEdit: () => {},
      onDelete: () => {},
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
      />
    </div>
  );
}
