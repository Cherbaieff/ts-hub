import { Files } from "lucide-react";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";

export function ProjectFilesEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border py-16 text-center">
      <Files className="size-8 text-muted-foreground" />
      <BaseTypography variant="h4" text="No translation files yet" />
      <BaseTypography
        variant="muted"
        text="Create a translation file to start adding keys."
      />
    </div>
  );
}
