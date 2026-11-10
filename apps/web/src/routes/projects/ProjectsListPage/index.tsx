import { ProjectForm } from "@/components/forms/ProjectForm";
import { ProjectsListHeader } from "./components/ProjectsListHeader";

export function ProjectsListPage() {
  return (
    <div>
      <ProjectsListHeader />
      <ProjectForm />
    </div>
  );
}
