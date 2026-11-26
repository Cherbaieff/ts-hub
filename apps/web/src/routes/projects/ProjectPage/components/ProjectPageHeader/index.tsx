import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BaseBreadcrumbs } from "@/components/BaseComponents/BaseBreadcrumbs";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseActionsDropdown } from "@/components/BaseComponents/BaseActionsDropdown";
import { BaseAlertDialog } from "@/components/BaseComponents/BaseAlertDialog";
import { ProjectForm } from "@/components/forms/ProjectForm";
import { useDeleteProject } from "@/api/hooks/projects";
import { Folder, Plus } from "lucide-react";
import { type ProjectResponseDto } from "@/api/generated/models";

type ProjectPageHeaderProps = {
  project: ProjectResponseDto;
};

export function ProjectPageHeader({ project }: ProjectPageHeaderProps) {
  const navigate = useNavigate();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { mutate: deleteProject, isPending: isProjectDeleting } =
    useDeleteProject();

  const handleConfirmDelete = () => {
    deleteProject(
      { slug: project.slug },
      {
        onSuccess: () => {
          setIsDeleteOpen(false);
          navigate("/projects");
        },
      },
    );
  };

  return (
    <header>
      <BaseBreadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Projects", to: "/projects" },
          { label: project.name },
        ]}
      />

      <div className="mt-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="p-4 bg-accent rounded-md">
            <Folder size={32} />
          </div>

          <div>
            <BaseTypography variant="h2" text={project.name} className="pb-1" />
            {project.description && (
              <BaseTypography variant="muted" text={project.description} />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <BaseButton variant="default" icon={<Plus />} label="Add Key" />
          <BaseActionsDropdown
            className="rounded-md border border-border hover:bg-accent aria-expanded:bg-accent dark:hover:bg-accent"
            actions={[
              {
                dropdownText: "Update",
                dropdownHandler: () => setIsEditOpen(true),
                includeSeparator: true,
              },
              {
                dropdownText: "Delete",
                dropdownHandler: () => setIsDeleteOpen(true),
                variant: "destructive",
              },
            ]}
          />
        </div>
      </div>

      <ProjectForm
        editData={project}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />

      <BaseAlertDialog
        title="Delete project"
        description="Pressing Delete removes the translation files completely and irreversibly. Confirm deletion?"
        descriptionVariant="destructive"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={isProjectDeleting}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onSuccess={handleConfirmDelete}
      />
    </header>
  );
}
