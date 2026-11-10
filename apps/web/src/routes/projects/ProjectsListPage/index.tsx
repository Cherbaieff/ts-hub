import { ProjectsDashboard } from "./components/ProjectsDashboard";
import { ProjectsListHeader } from "./components/ProjectsListHeader";

export function ProjectsListPage() {
  return (
    <div>
      <ProjectsListHeader />

      <ProjectsDashboard />
    </div>
  );
}
