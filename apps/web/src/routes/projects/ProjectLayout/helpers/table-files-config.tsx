import type { TranslationFileResponseDto } from "@/api/generated/models";
import { BaseActionsDropdown } from "@/components/BaseComponents/BaseActionsDropdown";
import { buildTableData } from "@/components/BaseComponents/BaseTable/buildTableData";
import type { BaseTableColumn } from "@/components/BaseComponents/BaseTable/types";
import { Spinner } from "@/components/ui/spinner";
import { formatDate } from "@/lib/dates";

export type FilesTableActions = {
  onRename: (file: TranslationFileResponseDto) => void;
  onDelete: (file: TranslationFileResponseDto) => void;
  deletingNamespace?: string;
};

export const filesTableColumns: BaseTableColumn[] = [
  { id: "namespace", text: "Namespace" },
  { id: "keys", text: "Keys" },
  { id: "created", text: "Created" },
  { id: "updated", text: "Updated" },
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
      { text: formatDate(file.createdAt) },
      { text: formatDate(file.updatedAt) },
      {
        align: "right",
        content:
          file.namespace === actions.deletingNamespace ? (
            <Spinner className="ml-auto" />
          ) : (
            <BaseActionsDropdown
              actions={[
                {
                  dropdownText: "Open Keys",
                  dropdownHandler: () => {},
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
          ),
      },
    ],
  });
