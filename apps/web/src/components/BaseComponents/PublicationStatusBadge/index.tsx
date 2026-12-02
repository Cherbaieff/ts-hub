import { cn } from "cn";
import { TranslationFileResponseDtoPublicationStatus } from "@/api/generated/models";

type PublicationStatusBadgeProps = {
  status: TranslationFileResponseDtoPublicationStatus;
  className?: string;
};

const STATUS_CONFIG: Record<
  TranslationFileResponseDtoPublicationStatus,
  { label: string; dotClassName: string; badgeClassName: string }
> = {
  DRAFT: {
    label: "Draft",
    dotClassName: "bg-muted-foreground",
    badgeClassName: "border-border bg-muted text-muted-foreground",
  },
  PUBLISHED: {
    label: "Published",
    dotClassName: "bg-success-foreground",
    badgeClassName: "border-success-border bg-success text-success-foreground",
  },
  UNPUBLISHED_CHANGES: {
    label: "Unpublished changes",
    dotClassName: "bg-warning-foreground",
    badgeClassName: "border-warning-border bg-warning text-warning-foreground",
  },
};

export function PublicationStatusBadge({
  status,
  className,
}: PublicationStatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium",
        config.badgeClassName,
        className,
      )}
    >
      <span
        className={cn("size-[7px] shrink-0 rounded-full", config.dotClassName)}
      />
      {config.label}
    </span>
  );
}
