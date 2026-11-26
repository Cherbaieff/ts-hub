import type { TranslationFileResponseDto } from "@/api/generated/models";
import { buildTableData } from "@/components/BaseComponents/BaseTable/buildTableData";
import type { BaseTableColumn } from "@/components/BaseComponents/BaseTable/types";
import { formatDate } from "@/lib/dates";

export const filesTableColumns: BaseTableColumn[] = [
  { id: "namespace", text: "Namespace" },
  { id: "keys", text: "Keys" },
  { id: "created", text: "Created" },
  { id: "updated", text: "Updated" },
];

export const buildFilesTableData = (
  files: TranslationFileResponseDto[] = [],
) =>
  buildTableData(files, {
    getId: (file) => file.id,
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
    ],
  });
