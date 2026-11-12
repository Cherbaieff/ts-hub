import { TriangleAlert } from "lucide-react";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { BaseButton } from "@/components/BaseComponents/BaseButton";

export function RootErrorFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <TriangleAlert className="size-10 text-destructive" />
      <BaseTypography variant="h2" text="Something went wrong" />
      <BaseTypography
        variant="muted"
        text="An unexpected error occurred. Please reload the page."
      />
      <BaseButton
        label="Reload page"
        onClick={() => window.location.reload()}
      />
    </div>
  );
}
