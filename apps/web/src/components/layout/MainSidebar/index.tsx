import { Link } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { ProjectsMenu } from "./components/ProjectsMenu";
import { Logo } from "./components/Logo";
import { UserFooter } from "./components/UserFooter";
import { useProjects } from "@/api/hooks/projects";

export function MainSidebar() {
  const { data: projects, isLoading: isProjectsLoading } = useProjects();

  return (
    <Sidebar /* variant="floating" */>
      <SidebarHeader className="flex-row items-center gap-2 pt-4 pb-3 pl-4">
        <Link to="/" className="flex items-center gap-2">
          <Logo className="size-8 shrink-0" />
          <span className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
            Translation Hub
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Available Projects</SidebarGroupLabel>
          <ProjectsMenu
            projects={projects}
            isProjectsLoading={isProjectsLoading}
          />
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <UserFooter />
      </SidebarFooter>
    </Sidebar>
  );
}
