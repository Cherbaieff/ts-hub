import type { ProjectResponseDto } from "@/api/generated/models";
import { BaseActionsDropdown } from "@/components/BaseComponents/BaseActionsDropdown";
import { BaseCopyCode } from "@/components/BaseComponents/BaseCopyCode";
import { buildTableData } from "@/components/BaseComponents/BaseTable/buildTableData";
import type { BaseTableColumn } from "@/components/BaseComponents/BaseTable/types";
import { Spinner } from "@/components/ui/spinner";
import { formatDateTime } from "@/lib/dates";

export type ProjectsTableActions = {
  onUpdate: (project: ProjectResponseDto) => void;
  onDelete: (project: ProjectResponseDto) => void;
  deletingSlug?: string;
};

export const projectsTableColumns: BaseTableColumn[] = [
  { id: "projects", text: "Projects" },
  { id: "slug", text: "Slug", tooltip: "Project unique identifier" },
  {
    id: "keys",
    text: "Keys",
  },
  {
    id: "translated",
    text: "Translated",
    tooltip: "Percentage of keys translated across all locales",
  },
  { id: "updated", text: "Updated" },
  { id: "actions", text: "Actions", align: "right" },
];

export const buildProjectsTableData = (
  projects: ProjectResponseDto[] = [],
  actions: ProjectsTableActions,
) =>
  buildTableData(projects, {
    getId: (project) => project.id,
    getRowClassName: (project) =>
      project.slug === actions.deletingSlug
        ? "pointer-events-none opacity-50"
        : undefined,
    getCells: (project) => [
      { text: project.name },
      { content: <BaseCopyCode value={project.slug} /> },
      { text: "—" },
      { text: "—" },
      { text: formatDateTime(project.updatedAt) },
      {
        align: "right",
        content:
          project.slug === actions.deletingSlug ? (
            <Spinner className="ml-auto" />
          ) : (
            <BaseActionsDropdown
              actions={[
                {
                  dropdownText: "Update",
                  dropdownHandler: () => actions.onUpdate(project),
                  includeSeparator: true,
                },
                {
                  dropdownText: "Delete",
                  dropdownHandler: () => actions.onDelete(project),
                  variant: "destructive",
                },
              ]}
            />
          ),
      },
    ],
  });
