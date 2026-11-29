import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { BaseToggleGroup } from "@/components/BaseComponents/BaseToggleGroup";
import { useProjectOutletContext } from "../../hooks/useProjectOutletContext";
import { useJsonPreviewLocale } from "../../hooks/useJsonPreviewLocale";
import { useSelectedTranslationFile } from "../../hooks/useSelectedTranslationFile";
import { useTranslationsViewMode } from "../../hooks/useTranslationsViewMode";
import { ExportJsonButton } from "./ExportJsonButton";
import { ProjectTranslationJsonView } from "./ProjectTranslationJsonView";
import { ProjectTranslationTableView } from "./ProjectTranslationTableView";

export function ProjectTranslationsTab() {
  const { project, files, isFilesLoading } = useProjectOutletContext();
  const { selectedFileId, fileOptions, handleFileChange } =
    useSelectedTranslationFile(files);
  const { view, setView } = useTranslationsViewMode();
  const { jsonLocale, handleJsonLocaleChange } = useJsonPreviewLocale();

  const selectedFile = files?.find(
    (file) => String(file.id) === selectedFileId,
  );

  const fileSelect = (
    <BaseSelect
      className="w-56"
      value={selectedFileId}
      onValueChange={handleFileChange}
      options={fileOptions}
      placeholder={isFilesLoading ? "Loading files..." : "Select a file"}
    />
  );

  const viewToggle = (
    <BaseToggleGroup
      value={view}
      onValueChange={setView}
      options={[
        { value: "table", label: "Table" },
        { value: "json", label: "JSON" },
      ]}
      ariaLabel="View"
      isDisabled={selectedFileId === null}
    />
  );

  const exportButton = (
    <ExportJsonButton
      slug={project.slug}
      namespace={selectedFile?.namespace}
      locale={jsonLocale}
      className="ml-auto"
    />
  );

  const viewProps = {
    project,
    isFilesLoading,
    selectedFileId,
    selectedFile,
    jsonLocale,
    handleJsonLocaleChange,
    fileSelect,
    viewToggle,
    exportButton,
  };

  return view === "json" ? (
    <ProjectTranslationJsonView {...viewProps} />
  ) : (
    <ProjectTranslationTableView {...viewProps} />
  );
}
