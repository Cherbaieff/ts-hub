import { useState } from "react";
import { useParams } from "react-router-dom";
import { useDeleteTranslationFile } from "@/api/hooks/files";
import { BaseTable } from "@/components/BaseComponents/BaseTable";
import { BaseAlertDialog } from "@/components/BaseComponents/BaseAlertDialog";
import { TranslationFileForm } from "@/components/forms/TranslationFileForm";
import { ImportAddLanguageForm } from "@/components/forms/ImportAddLanguageForm";
import type { TranslationFileResponseDto } from "@/api/generated/models";
import {
  buildFilesTableData,
  filesTableColumns,
} from "../../helpers/table-files-config";
import { useProjectOutletContext } from "../../hooks/useProjectOutletContext";
import { ProjectFilesEmptyState } from "./ProjectFilesEmptyState";

export function ProjectFilesTab() {
  const { project, files, isFilesLoading } = useProjectOutletContext();
  const { project: slug = "" } = useParams<{ project: string }>();
  const {
    mutate: deleteFile,
    isPending: isFileDeleting,
    variables: deleteVariables,
  } = useDeleteTranslationFile();

  const [renameFile, setRenameFile] =
    useState<TranslationFileResponseDto | null>(null);
  const [addLanguageFile, setAddLanguageFile] =
    useState<TranslationFileResponseDto | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<TranslationFileResponseDto | null>(null);

  const deletingNamespace = isFileDeleting
    ? deleteVariables?.namespace
    : undefined;

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    deleteFile(
      { slug, namespace: deleteTarget.namespace },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  if (!isFilesLoading && !files?.length) {
    return <ProjectFilesEmptyState />;
  }

  const rows = buildFilesTableData(files, {
    slug,
    onAddLanguage: (file) => setAddLanguageFile(file),
    onRename: (file) => setRenameFile(file),
    onDelete: (file) => setDeleteTarget(file),
    deletingNamespace,
  });

  return (
    <div className="mt-8">
      <BaseTable
        tableHeaderProps={{ columns: filesTableColumns }}
        tableBodyProps={{ rows, isLoading: isFilesLoading }}
      />

      {renameFile && (
        <TranslationFileForm
          slug={slug}
          editData={renameFile}
          open={Boolean(renameFile)}
          onOpenChange={(open) => {
            if (!open) setRenameFile(null);
          }}
        />
      )}

      <ImportAddLanguageForm
        slug={slug}
        projectName={project?.name}
        defaultNamespace={addLanguageFile?.namespace}
        open={Boolean(addLanguageFile)}
        onOpenChange={(open) => {
          if (!open) setAddLanguageFile(null);
        }}
      />

      <BaseAlertDialog
        title="Delete translation file"
        description="Pressing Delete removes the file and all its translation keys completely and irreversibly. Confirm deletion?"
        descriptionVariant="destructive"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={isFileDeleting}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onSuccess={handleConfirmDelete}
      />
    </div>
  );
}
