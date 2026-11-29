import { useMemo, useState } from "react";
import { NavLink, Outlet, useMatch, useParams } from "react-router-dom";
import { Files, Globe } from "lucide-react";
import { useProject } from "@/api/hooks/projects";
import { useTranslationFiles } from "@/api/hooks/files";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PROJECTS_TAB_CONFIG } from "./helpers/tab-config";
import type { ProjectOutletContext } from "./hooks/useProjectOutletContext";
import { ProjectPageHeader } from "./components/ProjectPageHeader";
import { ProjectPageSkeleton } from "./components/ProjectPageSkeleton";

export function ProjectLayout() {
  const { project: slug = "" } = useParams<{ project: string }>();
  const { data: project, isLoading, isError } = useProject(slug);
  const { data: files, isLoading: isFilesLoading } = useTranslationFiles(slug);

  const isFilesTabActive = Boolean(useMatch("/projects/:project/files"));
  const activeTab = isFilesTabActive
    ? PROJECTS_TAB_CONFIG.FILES
    : PROJECTS_TAB_CONFIG.TRANSLATIONS;

  const [lastSelectedFileId, setLastSelectedFileId] = useState<string | null>(
    null,
  );

  const outletContext = useMemo<ProjectOutletContext | null>(
    () =>
      project
        ? {
            project,
            files,
            isFilesLoading,
            lastSelectedFileId,
            setLastSelectedFileId,
          }
        : null,
    [project, files, isFilesLoading, lastSelectedFileId],
  );

  if (isLoading) {
    return <ProjectPageSkeleton />;
  }

  if (isError || !project || !outletContext) {
    return <BaseTypography variant="muted" text="Project not found." />;
  }

  return (
    <div>
      <ProjectPageHeader project={project} activeTab={activeTab} />
      <div className="mt-8">
        <Tabs value={activeTab} onValueChange={() => {}}>
          <TabsList variant="line">
            <TabsTrigger
              value={PROJECTS_TAB_CONFIG.TRANSLATIONS}
              nativeButton={false}
              render={<NavLink to="translations" />}
            >
              <Globe />
              Translations
            </TabsTrigger>
            <TabsTrigger
              value={PROJECTS_TAB_CONFIG.FILES}
              nativeButton={false}
              render={<NavLink to="files" />}
            >
              <Files />
              Files
            </TabsTrigger>
          </TabsList>
          <Outlet context={outletContext} />
        </Tabs>
      </div>
    </div>
  );
}
