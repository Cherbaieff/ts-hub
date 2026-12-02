import { useState } from "react";
import type { TranslationFileResponseDto } from "@/api/generated/models";
import { TranslationFileResponseDtoPublicationStatus } from "@/api/generated/models";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { PublicationStatusBadge } from "@/components/BaseComponents/PublicationStatusBadge";
import { PublishChangesDialog } from "@/components/BaseComponents/PublishChangesDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnpublishedChanges } from "@/api/hooks/publication";
import { formatDate } from "@/lib/dates";

type FileStatusStripProps = {
  slug: string;
  file: TranslationFileResponseDto | undefined;
  isLoading: boolean;
};

const STRIP_CLASSNAME =
  "flex shrink-0 flex-wrap items-center gap-2 rounded-xl border border-border bg-card py-2 pr-2 pl-4";

const getStatusText = (file: TranslationFileResponseDto): string => {
  const publishedDate = file.publishedAt ? formatDate(file.publishedAt) : "—";

  switch (file.publicationStatus) {
    case TranslationFileResponseDtoPublicationStatus.DRAFT:
      return "Never published";
    case TranslationFileResponseDtoPublicationStatus.UNPUBLISHED_CHANGES:
      return `Last published ${publishedDate}`;
    case TranslationFileResponseDtoPublicationStatus.PUBLISHED:
      return `Published ${publishedDate} · up to date`;
  }
};

export function FileStatusStrip({ slug, file, isLoading }: FileStatusStripProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const isDraft =
    file?.publicationStatus === TranslationFileResponseDtoPublicationStatus.DRAFT;

  const {
    data: changesData,
    isLoading: isChangesLoading,
    isError: isChangesError,
    refetch: refetchChanges,
  } = useUnpublishedChanges(
    slug,
    file?.namespace ?? "",
    Boolean(file) && !isDraft,
  );

  if (isLoading || !file) {
    return (
      <div className={STRIP_CLASSNAME}>
        <Skeleton className="h-6 w-72" />
      </div>
    );
  }

  const isPublished =
    file.publicationStatus ===
    TranslationFileResponseDtoPublicationStatus.PUBLISHED;

  const totalChanges = changesData
    ? changesData.summary.added +
      changesData.summary.modified +
      changesData.summary.deleted
    : 0;

  return (
    <div className={STRIP_CLASSNAME}>
      <span className="font-mono text-sm text-foreground">
        {file.namespace}
      </span>
      <span className="text-muted-foreground">·</span>
      <PublicationStatusBadge status={file.publicationStatus} />
      <span className="text-muted-foreground">·</span>
      <span className="text-sm text-muted-foreground">
        {getStatusText(file)}
      </span>

      <div className="ml-auto flex items-center gap-2">
        {!isDraft && totalChanges > 0 && (
          <BaseButton
            label={`View changes (${totalChanges})`}
            variant="link"
            onClick={() => setIsDialogOpen(true)}
          />
        )}
        {!isPublished && (
          <BaseButton
            label="Publish"
            variant={isDraft ? "default" : "secondary"}
            className={
              isDraft
                ? undefined
                : "border-accent-border bg-accent text-accent-foreground hover:bg-accent/80"
            }
            onClick={() => setIsDialogOpen(true)}
          />
        )}
      </div>

      <PublishChangesDialog
        slug={slug}
        file={file}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        changesData={changesData}
        isChangesLoading={isChangesLoading}
        isChangesError={isChangesError}
        onRetryChanges={refetchChanges}
      />
    </div>
  );
}
