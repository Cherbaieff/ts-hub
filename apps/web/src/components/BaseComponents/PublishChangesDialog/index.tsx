import { useEffect, useMemo, useState } from "react";
import { cn } from "cn";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { BaseToggleGroup } from "@/components/BaseComponents/BaseToggleGroup";
import { BaseTablePagination } from "@/components/BaseComponents/BaseTable/BaseTablePagination";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TranslationChangeDtoType,
  TranslationFileResponseDtoPublicationStatus,
  type ChangesResponseDto,
  type TranslationChangeDto,
  type TranslationFileResponseDto,
} from "@/api/generated/models";
import { usePublishTranslationFile } from "@/api/hooks/publication";
import { LOCALE_LABELS } from "@/lib/locales";
import { formatDate } from "@/lib/dates";

type ChangeTypeFilter = "all" | TranslationChangeDtoType;

type PublishChangesDialogProps = {
  slug: string;
  file: TranslationFileResponseDto;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  changesData: ChangesResponseDto | undefined;
  isChangesLoading: boolean;
  isChangesError: boolean;
  onRetryChanges: () => void;
};

const PAGE_SIZE = 50;
const PAGINATION_THRESHOLD = 200;

const TYPE_LABEL: Record<TranslationChangeDtoType, string> = {
  added: "Added",
  modified: "Modified",
  deleted: "Deleted",
};

const TYPE_PILL_CLASSNAME: Record<TranslationChangeDtoType, string> = {
  added: "border-success-border bg-success text-success-foreground",
  modified: "border-warning-border bg-warning text-warning-foreground",
  deleted: "border-destructive/30 bg-destructive/10 text-destructive",
};

const localeLabel = (locale: string) => {
  const label = LOCALE_LABELS[locale as keyof typeof LOCALE_LABELS];
  return label ? `${label} (${locale})` : locale;
};

function groupByLocale(changes: TranslationChangeDto[]) {
  const locales = new Set<string>();
  for (const change of changes) locales.add(change.locale);
  return [...locales].sort();
}

function KeyPathCell({ path }: { path: string[] }) {
  return (
    <span className="font-mono text-xs text-foreground">
      {path.map((segment, index) => (
        <span key={index}>
          {index > 0 && <span className="text-muted-foreground"> › </span>}
          {segment}
        </span>
      ))}
    </span>
  );
}

function ChangeTypePill({ type }: { type: TranslationChangeDtoType }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        TYPE_PILL_CLASSNAME[type],
      )}
    >
      {TYPE_LABEL[type]}
    </span>
  );
}

function PublishedNowCell({ change }: { change: TranslationChangeDto }) {
  if (change.type === TranslationChangeDtoType.added) {
    return <span className="text-xs text-muted-foreground">— not published</span>;
  }

  return (
    <span
      className={cn(
        "whitespace-pre-wrap break-all rounded bg-destructive/10 px-1.5 py-0.5 text-xs text-destructive",
        change.type === TranslationChangeDtoType.modified && "line-through",
      )}
    >
      {change.publishedValue}
    </span>
  );
}

function ChangesTableHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Key
        </TableHead>
        <TableHead className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Change
        </TableHead>
        <TableHead className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Published now
        </TableHead>
        <TableHead className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Will be published
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}

function ChangesTableSkeleton() {
  return (
    <Table className="border-none shadow-none" size="full">
      <ChangesTableHeader />
      <TableBody>
        {Array.from({ length: 5 }).map((_, rowIndex) => (
          <TableRow key={rowIndex}>
            {Array.from({ length: 4 }).map((_, cellIndex) => (
              <TableCell key={cellIndex}>
                <Skeleton className="h-4 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function WillBePublishedCell({ change }: { change: TranslationChangeDto }) {
  if (change.type === TranslationChangeDtoType.deleted) {
    return <span className="text-xs text-muted-foreground">— will be removed</span>;
  }

  return (
    <span className="whitespace-pre-wrap break-all rounded bg-success-foreground/10 px-1.5 py-0.5 text-xs text-success-foreground">
      {change.draftValue}
    </span>
  );
}

export function PublishChangesDialog({
  slug,
  file,
  open,
  onOpenChange,
  changesData,
  isChangesLoading,
  isChangesError,
  onRetryChanges,
}: PublishChangesDialogProps) {
  const isDraft =
    file.publicationStatus === TranslationFileResponseDtoPublicationStatus.DRAFT;

  const [selectedType, setSelectedType] = useState<ChangeTypeFilter>("all");
  const [selectedLocaleState, setSelectedLocaleState] = useState<
    string | null
  >(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (open) {
      setSelectedType("all");
      setSelectedLocaleState(null);
      setPage(1);
    }
  }, [open]);

  const changes = useMemo(() => changesData?.changes ?? [], [changesData]);
  const locales = useMemo(() => groupByLocale(changes), [changes]);
  const selectedLocale = selectedLocaleState ?? locales[0] ?? null;

  const localeChanges = useMemo(
    () => changes.filter((change) => change.locale === selectedLocale),
    [changes, selectedLocale],
  );

  const countsByType = useMemo(
    () => ({
      added: localeChanges.filter(
        (change) => change.type === TranslationChangeDtoType.added,
      ).length,
      modified: localeChanges.filter(
        (change) => change.type === TranslationChangeDtoType.modified,
      ).length,
      deleted: localeChanges.filter(
        (change) => change.type === TranslationChangeDtoType.deleted,
      ).length,
    }),
    [localeChanges],
  );

  const filteredChanges = useMemo(
    () =>
      selectedType === "all"
        ? localeChanges
        : localeChanges.filter((change) => change.type === selectedType),
    [localeChanges, selectedType],
  );

  useEffect(() => {
    setPage(1);
  }, [selectedType, selectedLocale]);

  const shouldPaginate = filteredChanges.length > PAGINATION_THRESHOLD;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredChanges.length / PAGE_SIZE),
  );
  const visibleChanges = shouldPaginate
    ? filteredChanges.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filteredChanges;

  const totalChanges = changesData
    ? changesData.summary.added +
      changesData.summary.modified +
      changesData.summary.deleted
    : 0;

  const { mutate: publish, isPending } = usePublishTranslationFile();

  const handlePublish = () => {
    publish(
      { slug, namespace: file.namespace },
      { onSuccess: () => onOpenChange(false) },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="px-4 pt-8 sm:max-w-[1000px]"
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle>
            Publish{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-sm text-foreground">
              {file.namespace}
            </code>
            ?
          </DialogTitle>
          <DialogDescription>
            {isDraft
              ? "This file has never been published. Everything below will be published for the first time."
              : `Compared with the last published version from ${
                  file.publishedAt ? formatDate(file.publishedAt) : "—"
                }. Apps will receive these changes after publishing.`}
          </DialogDescription>
        </DialogHeader>

        {isDraft ? (
          <div className="py-10 text-center text-sm text-muted-foreground">
            No comparison available
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BaseToggleGroup
                ariaLabel="Filter by change type"
                value={selectedType}
                onValueChange={setSelectedType}
                options={[
                  {
                    value: "all",
                    label: `All ${localeChanges.length}`,
                  },
                  {
                    value: TranslationChangeDtoType.added,
                    label: (
                      <>
                        Added{" "}
                        <span className="text-success-foreground">
                          {countsByType.added}
                        </span>
                      </>
                    ),
                  },
                  {
                    value: TranslationChangeDtoType.modified,
                    label: (
                      <>
                        Modified{" "}
                        <span className="text-warning-foreground">
                          {countsByType.modified}
                        </span>
                      </>
                    ),
                  },
                  {
                    value: TranslationChangeDtoType.deleted,
                    label: (
                      <>
                        Deleted{" "}
                        <span className="text-destructive">
                          {countsByType.deleted}
                        </span>
                      </>
                    ),
                  },
                ]}
              />

              <BaseSelect
                className="w-56"
                value={selectedLocale}
                onValueChange={setSelectedLocaleState}
                options={locales.map((locale) => ({
                  value: locale,
                  label: localeLabel(locale),
                }))}
                placeholder="Language"
              />
            </div>

            {isChangesLoading && (
              <div className="max-h-[360px] overflow-y-auto rounded-lg border border-border">
                <ChangesTableSkeleton />
              </div>
            )}

            {!isChangesLoading && isChangesError && (
              <div className="flex flex-col items-center gap-3 py-10 text-sm text-muted-foreground">
                Something went wrong loading changes.
                <BaseButton
                  label="Retry"
                  variant="secondary"
                  size="sm"
                  onClick={onRetryChanges}
                />
              </div>
            )}

            {!isChangesLoading && !isChangesError && (
              <>
                <div className="max-h-[360px] overflow-y-auto rounded-lg border border-border">
                  <Table className="border-none shadow-none" size="full">
                    <ChangesTableHeader />
                    <TableBody>
                      {visibleChanges.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className="h-24 text-center text-sm text-muted-foreground"
                          >
                            No changes for this filter.
                          </TableCell>
                        </TableRow>
                      ) : (
                        visibleChanges.map((change) => (
                          <TableRow
                            key={`${change.locale}-${change.path.join(".")}`}
                          >
                            <TableCell>
                              <KeyPathCell path={change.path} />
                            </TableCell>
                            <TableCell>
                              <ChangeTypePill type={change.type} />
                            </TableCell>
                            <TableCell>
                              <PublishedNowCell change={change} />
                            </TableCell>
                            <TableCell>
                              <WillBePublishedCell change={change} />
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {shouldPaginate && (
                  <BaseTablePagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                )}
              </>
            )}
          </>
        )}

        <DialogFooter className="sm:justify-between">
          <div className="text-sm text-muted-foreground">
            {!isDraft && changesData && (
              <>
                <span className="text-success-foreground">
                  {changesData.summary.added} added
                </span>
                {" · "}
                <span className="text-warning-foreground">
                  {changesData.summary.modified} modified
                </span>
                {" · "}
                <span className="text-destructive">
                  {changesData.summary.deleted} deleted
                </span>
              </>
            )}
          </div>

          <div className="flex gap-2">
            <DialogClose
              onMouseDown={(event) => event.preventDefault()}
              render={
                <BaseButton
                  label="Cancel"
                  variant="secondary"
                  isDisabled={isPending}
                />
              }
            />
            <BaseButton
              label={
                isPending
                  ? "Publishing…"
                  : isDraft
                    ? "Publish"
                    : `Publish ${totalChanges} changes`
              }
              isLoading={isPending}
              isDisabled={isPending}
              onClick={handlePublish}
            />
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
