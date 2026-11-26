import { BaseBreadcrumbs } from "@/components/BaseComponents/BaseBreadcrumbs";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { Folder, Plus } from "lucide-react";
import { type ProjectResponseDto } from "@/api/generated/models";
import { PROJECTS_TAB_CONFIG } from "../../helpers/tab-config";
import { TranslationFileForm } from "@/components/forms/TranslationFileForm";

type ProjectPageHeaderProps = {
  project: ProjectResponseDto;
  activeTab: string;
};

export function ProjectPageHeader({
  project,
  activeTab,
}: ProjectPageHeaderProps) {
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

        <div className="flex items-center gap-3">
          {activeTab === PROJECTS_TAB_CONFIG.TRANSLATIONS && (
            <BaseButton
              variant="default"
              icon={<Plus />}
              label="Add Translation Key"
            />
          )}
          {activeTab === PROJECTS_TAB_CONFIG.FILES && (
            <TranslationFileForm
              slug={project.slug}
              projectName={project.name}
            />
          )}
        </div>
      </div>
    </header>
  );
}
