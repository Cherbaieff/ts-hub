import { useState } from "react";
import { useParams } from "react-router-dom";
import { Files, Globe } from "lucide-react";
import { useProject } from "@/api/hooks/projects";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectTranslationsTab } from "./components/ProjectTranslationsTab";
import { ProjectFilesTab } from "./components/ProjectFilesTab";
import { PROJECTS_TAB_CONFIG } from "./helpers/tab-config";
import { ProjectPageHeader } from "./components/ProjectPageHeader";
import { ProjectPageSkeleton } from "./components/ProjectPageSkeleton";

export function ProjectPage() {
  const { project: slug = "" } = useParams<{ project: string }>();
  const { data: project, isLoading, isError } = useProject(slug);
  const [activeTab, setActiveTab] = useState<string>(
    PROJECTS_TAB_CONFIG.TRANSLATIONS,
  );

  if (isLoading) {
    return <ProjectPageSkeleton />;
  }

  if (isError || !project) {
    return <BaseTypography variant="muted" text="Project not found." />;
  }

  return (
    <div>
      <ProjectPageHeader project={project} activeTab={activeTab} />
      <div className="mt-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList variant="line">
            <TabsTrigger value={PROJECTS_TAB_CONFIG.TRANSLATIONS}>
              <Globe />
              Translations
            </TabsTrigger>
            <TabsTrigger value={PROJECTS_TAB_CONFIG.FILES}>
              <Files />
              Files
            </TabsTrigger>
          </TabsList>
          <TabsContent value={PROJECTS_TAB_CONFIG.TRANSLATIONS}>
            <ProjectTranslationsTab />
          </TabsContent>
          <TabsContent value={PROJECTS_TAB_CONFIG.FILES}>
            <ProjectFilesTab slug={slug} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
