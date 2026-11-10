import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { Folder, Plus } from "lucide-react";

export function ProjectsListHeader() {
  return (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-6">
        <div className="p-4 bg-accent rounded-md">
          <Folder size={32} />
        </div>

        <div>
          <BaseTypography variant="h2" text="Projects" className="pb-1" />
          <BaseTypography
            variant="muted"
            text="Manage your translation projects, track progress, and access project resources"
          />
        </div>
      </div>

      <div>
        <BaseButton label="Create Project" size="lg" icon={<Plus />} />
      </div>
    </div>
  );
}
