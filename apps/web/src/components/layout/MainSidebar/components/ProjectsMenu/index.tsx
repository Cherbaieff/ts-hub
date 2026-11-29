import {
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight, Folder } from "lucide-react";
import { useState } from "react";
import type { ProjectResponseDto } from "@/api/generated/models";
import { NavLink, useLocation } from "react-router-dom";

type ProjectMenuProps = {
  projects: ProjectResponseDto[];
  isProjectsLoading: boolean;
};

export function ProjectsMenu({
  projects,
  isProjectsLoading,
}: ProjectMenuProps) {
  const { pathname } = useLocation();
  const isProjectsSectionActive = pathname.startsWith("/projects");
  const [open, setOpen] = useState(isProjectsSectionActive);

  return (
    <SidebarMenu>
      <Collapsible
        render={<SidebarMenuItem />}
        className="group/collapsible"
        open={open}
        onOpenChange={setOpen}
      >
        <SidebarMenuButton
          isActive={pathname === "/projects"}
          render={<NavLink to={`/projects`} />}
        >
          Projects
        </SidebarMenuButton>

        <CollapsibleTrigger
          render={
            <SidebarMenuAction>
              {open ? <ChevronDown /> : <ChevronRight />}
            </SidebarMenuAction>
          }
        />

        <CollapsibleContent>
          <SidebarMenuSub>
            {isProjectsLoading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <SidebarMenuSubItem key={index}>
                    <SidebarMenuSkeleton showIcon />
                  </SidebarMenuSubItem>
                ))
              : projects.map((project) => {
                  const projectPath = `/projects/${project.slug}`;
                  const isProjectActive =
                    pathname === projectPath ||
                    pathname.startsWith(`${projectPath}/`);

                  return (
                    <SidebarMenuSubItem key={project.id}>
                      <SidebarMenuSubButton
                        isActive={isProjectActive}
                        render={<NavLink to={projectPath} />}
                      >
                        <Folder className="lucide" size={12} />
                        {project.name}
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  );
                })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenu>
  );
}
