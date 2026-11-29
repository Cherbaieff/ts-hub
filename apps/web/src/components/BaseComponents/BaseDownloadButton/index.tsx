import { ChevronDown, Download } from "lucide-react";
import { cn } from "cn";
import { BaseButton } from "../BaseButton";

type BaseDownloadButtonProps = {
  label: string;
  downloadingLabel?: string;
  isDownloading?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
  className?: string;
};

export function BaseDownloadButton({
  label,
  downloadingLabel = "Downloading…",
  isDownloading = false,
  isDisabled = false,
  onClick,
  className,
}: BaseDownloadButtonProps) {
  return (
    <BaseButton
      type="button"
      variant="ghost"
      label={
        <>
          {isDownloading ? downloadingLabel : label}
          {!isDownloading && <ChevronDown className="size-3.5" />}
        </>
      }
      icon={<Download />}
      isLoading={isDownloading}
      isDisabled={isDisabled}
      onClick={onClick}
      className={cn(
        "gap-1.5 rounded-lg border border-border bg-muted text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
    />
  );
}
