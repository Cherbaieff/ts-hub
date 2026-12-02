import { Link } from "react-router-dom";
import type { TranslationFileResponseDto } from "@/api/generated/models";
import { BaseActionsDropdown } from "@/components/BaseComponents/BaseActionsDropdown";
import { PublicationStatusBadge } from "@/components/BaseComponents/PublicationStatusBadge";
import { PublishFileButton } from "@/components/BaseComponents/PublishFileButton";
import { buildTableData } from "@/components/BaseComponents/BaseTable/buildTableData";
import type { BaseTableColumn } from "@/components/BaseComponents/BaseTable/types";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatDate } from "@/lib/dates";

export type FilesTableActions = {
  slug: string;
  onAddLanguage: (file: TranslationFileResponseDto) => void;
  onRename: (file: TranslationFileResponseDto) => void;
  onDelete: (file: TranslationFileResponseDto) => void;
  deletingNamespace?: string;
};

export const filesTableColumns: BaseTableColumn[] = [
  { id: "namespace", text: "Namespace" },
  { id: "keys", text: "Keys" },
  { id: "updated", text: "Updated" },
  { id: "status", text: "Status" },
  { id: "published", text: "Published" },
  { id: "actions", text: "Actions", align: "right" },
];

export const buildFilesTableData = (
  files: TranslationFileResponseDto[] = [],
  actions: FilesTableActions,
) =>
  buildTableData(files, {
    getId: (file) => file.id,
    getRowClassName: (file) =>
      file.namespace === actions.deletingNamespace
        ? "pointer-events-none opacity-50"
        : undefined,
    getCells: (file) => [
      {
        content: (
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            {file.namespace}
          </code>
        ),
      },
      { text: "—" },
      { text: formatDate(file.updatedAt) },
      {
        content: <PublicationStatusBadge status={file.publicationStatus} />,
      },
      {
        text: file.publishedAt ? formatDate(file.publishedAt) : "—",
      },
      {
        align: "right",
        content:
          file.namespace === actions.deletingNamespace ? (
            <Spinner className="ml-auto" />
          ) : (
            <div className="flex items-center justify-end gap-2">
              <PublishFileButton
                slug={actions.slug}
                namespace={file.namespace}
                publicationStatus={file.publicationStatus}
                variant="secondary"
                size="sm"
                className="border-accent-border bg-accent text-accent-foreground hover:bg-accent/80"
              />
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    to={`/projects/${actions.slug}/translations?file=${file.id}`}
                  />
                }
              >
                Open keys
              </Button>
              <BaseActionsDropdown
                actions={[
                  {
                    dropdownText: "Add language",
                    dropdownHandler: () => actions.onAddLanguage(file),
                  },
                  {
                    dropdownText: "Rename File",
                    dropdownHandler: () => actions.onRename(file),
                    includeSeparator: true,
                  },
                  {
                    dropdownText: "Delete",
                    dropdownHandler: () => actions.onDelete(file),
                    variant: "destructive",
                  },
                ]}
              />
            </div>
          ),
      },
    ],
  });
