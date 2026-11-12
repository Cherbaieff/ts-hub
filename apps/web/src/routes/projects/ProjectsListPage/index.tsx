import { ProjectsDashboard } from "./components/ProjectsDashboard";
import { ProjectsListHeader } from "./components/ProjectsListHeader";
import { BaseBreadcrumbs } from "@/components/BaseComponents/BaseBreadcrumbs";

export function ProjectsListPage() {
  return (
    <div>
      <BaseBreadcrumbs
        items={[{ label: "Home", to: "/" }, { label: "Projects" }]}
      />

      <div className="mt-4">
        <ProjectsListHeader />

        <ProjectsDashboard />
      </div>
    </div>
  );
}
