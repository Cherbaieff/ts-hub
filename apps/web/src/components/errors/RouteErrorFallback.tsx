import type { FallbackProps } from "react-error-boundary";
import { TriangleAlert } from "lucide-react";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { BaseButton } from "@/components/BaseComponents/BaseButton";

export function RouteErrorFallback({ resetErrorBoundary }: FallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border p-10 text-center">
      <TriangleAlert className="size-8 text-destructive" />
      <BaseTypography variant="h3" text="Something went wrong" />
      <BaseTypography variant="muted" text="This section failed to load." />
      <BaseButton
        label="Try again"
        variant="outline"
        onClick={resetErrorBoundary}
      />
    </div>
  );
}
