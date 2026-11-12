import { useNavigate } from "react-router-dom";
import { FileQuestion } from "lucide-react";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { BaseButton } from "@/components/BaseComponents/BaseButton";

export function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[calc(100dvh-3rem)] flex-col items-center justify-center gap-4 text-center">
      <FileQuestion className="size-10 text-muted-foreground" />
      <BaseTypography variant="h2" text="Page not found" />
      <BaseTypography
        variant="muted"
        text="The page you are looking for doesn't exist or has been moved."
      />
      <BaseButton label="Back to home" onClick={() => navigate("/")} />
    </div>
  );
}
