import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ProjectsMenu } from "./components/ProjectsMenu";
import { useProjects } from "@/api/hooks/projects";

export function MainSidebar() {
  const { data: projects, isLoading: isProjectsLoading } = useProjects();

  return (
    <Sidebar /* variant="floating" */>
      <SidebarHeader>Translation hub</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Available Projects</SidebarGroupLabel>
          <ProjectsMenu
            projects={projects}
            isProjectsLoading={isProjectsLoading}
          />
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>Sidebar Footer</SidebarFooter>
    </Sidebar>
  );
}
