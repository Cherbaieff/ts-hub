import { useState } from "react";
import { useProjects, useDeleteProject } from "@/api/hooks/projects";
import type { ProjectResponseDto } from "@/api/generated/models";
import { BaseTable } from "@/components/BaseComponents/BaseTable";
import { BaseAlertDialog } from "@/components/BaseComponents/BaseAlertDialog";
import { ProjectForm } from "@/components/forms/ProjectForm";
import {
  buildProjectsTableData,
  projectsTableColumns,
} from "../../helpers/table-config";

export function ProjectsTable() {
  const { data: projects, isLoading: isProjectsLoading } = useProjects();
  const {
    mutate: deleteProject,
    isPending: isProjectDeleting,
    variables: deleteVariables,
  } = useDeleteProject();

  const [editProject, setEditProject] = useState<ProjectResponseDto | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ProjectResponseDto | null>(
    null,
  );

  const deletingSlug = isProjectDeleting ? deleteVariables?.slug : undefined;

  const rows = buildProjectsTableData(projects, {
    onUpdate: (project) => setEditProject(project),
    onDelete: (project) => setDeleteTarget(project),
    deletingSlug,
  });

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    deleteProject(
      { slug: deleteTarget.slug },
      { onSuccess: () => setDeleteTarget(null) },
    );
  };

  return (
    <div>
      <BaseTable
        tableHeaderProps={{ columns: projectsTableColumns }}
        tableBodyProps={{ rows, isLoading: isProjectsLoading }}
      />

      {editProject && (
        <ProjectForm
          editData={editProject}
          open={Boolean(editProject)}
          onOpenChange={(open) => {
            if (!open) setEditProject(null);
          }}
        />
      )}

      <BaseAlertDialog
        title="Delete project"
        description="Pressing Delete removes the translation files completely and irreversibly. Confirm deletion?"
        descriptionVariant="destructive"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={isProjectDeleting}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onSuccess={handleConfirmDelete}
      />
    </div>
  );
}
