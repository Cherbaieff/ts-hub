import { useTranslationFiles } from "@/api/hooks/files";
import { BaseTable } from "@/components/BaseComponents/BaseTable";
import {
  buildFilesTableData,
  filesTableColumns,
} from "../../helpers/table-config";
import { ProjectFilesEmptyState } from "./ProjectFilesEmptyState";

type ProjectFilesTabProps = {
  slug: string;
};

export function ProjectFilesTab({ slug }: ProjectFilesTabProps) {
  const { data: files, isLoading: isFilesLoading } = useTranslationFiles(slug);

  if (!isFilesLoading && !files?.length) {
    return <ProjectFilesEmptyState />;
  }

  const rows = buildFilesTableData(files);

  return (
    <BaseTable
      tableHeaderProps={{ columns: filesTableColumns }}
      tableBodyProps={{ rows, isLoading: isFilesLoading }}
    />
  );
}
