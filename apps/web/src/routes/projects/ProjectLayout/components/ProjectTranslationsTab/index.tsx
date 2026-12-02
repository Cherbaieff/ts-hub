import { useState } from "react";
import { Files, Plus, Upload } from "lucide-react";
import { BaseEmpty } from "@/components/BaseComponents/BaseEmpty";
import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { BaseToggleGroup } from "@/components/BaseComponents/BaseToggleGroup";
import { FileStatusStrip } from "@/components/BaseComponents/FileStatusStrip";
import { TranslationFileForm } from "@/components/forms/TranslationFileForm";
import { ImportNewFileForm } from "@/components/forms/ImportNewFileForm";
import { useProjectOutletContext } from "../../hooks/useProjectOutletContext";
import { useJsonPreviewLocale } from "../../hooks/useJsonPreviewLocale";
import { useSelectedTranslationFile } from "../../hooks/useSelectedTranslationFile";
import { useTranslationsViewMode } from "../../hooks/useTranslationsViewMode";
import { ExportJsonButton } from "./ExportJsonButton";
import { ImportFileMenuButton } from "./ImportFileMenuButton";
import { ProjectTranslationJsonView } from "./ProjectTranslationJsonView";
import { ProjectTranslationTableView } from "./ProjectTranslationTableView";

export function ProjectTranslationsTab() {
  const {
    project,
    files,
    isFilesLoading,
    lastSelectedFileId,
    setLastSelectedFileId,
  } = useProjectOutletContext();
  const { selectedFileId, fileOptions, handleFileChange } =
    useSelectedTranslationFile(
      files,
      lastSelectedFileId,
      setLastSelectedFileId,
    );
  const { view, setView } = useTranslationsViewMode();
  const { jsonLocale, handleJsonLocaleChange } = useJsonPreviewLocale();
  const [isCreateFileOpen, setIsCreateFileOpen] = useState(false);
  const [isImportNewFileOpen, setIsImportNewFileOpen] = useState(false);

  const selectedFile = files?.find(
    (file) => String(file.id) === selectedFileId,
  );

  if (!isFilesLoading && !files?.length) {
    return (
      <>
        <BaseEmpty
          className="mt-8"
          icon={<Files />}
          title="No translation files yet"
          description="Create a translation file to start adding keys."
          buttons={[
            {
              label: "Create Translation File",
              icon: <Plus />,
              onClick: () => setIsCreateFileOpen(true),
            },
            {
              label: "Import Translation File",
              variant: "secondary",
              icon: <Upload />,
              onClick: () => setIsImportNewFileOpen(true),
            },
          ]}
        />
        <TranslationFileForm
          slug={project.slug}
          projectName={project.name}
          open={isCreateFileOpen}
          onOpenChange={setIsCreateFileOpen}
        />
        <ImportNewFileForm
          slug={project.slug}
          projectName={project.name}
          open={isImportNewFileOpen}
          onOpenChange={setIsImportNewFileOpen}
        />
      </>
    );
  }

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
    <>
      <ImportFileMenuButton
        slug={project.slug}
        projectName={project.name}
        defaultNamespace={selectedFile?.namespace}
        className="ml-auto"
      />
      <ExportJsonButton
        slug={project.slug}
        namespace={selectedFile?.namespace}
        locale={jsonLocale}
      />
    </>
  );

  const fileStatusStrip = (
    <FileStatusStrip
      key={selectedFile?.id}
      slug={project.slug}
      file={selectedFile}
      isLoading={isFilesLoading}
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
    fileStatusStrip,
  };

  return view === "json" ? (
    <ProjectTranslationJsonView {...viewProps} />
  ) : (
    <ProjectTranslationTableView {...viewProps} />
  );
}
