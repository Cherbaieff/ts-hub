import { Table } from "@/components/ui/table";
import { BaseTableHeader, type BaseTableHeaderProps } from "./BaseTableHeader";
import { BaseTableBody, type BaseTableBodyProps } from "./BaseTableBody";
import { BaseTablePagination } from "./BaseTablePagination";
import type { BaseTablePaginationProps } from "./types";

type BaseTableProps = {
  tableHeaderProps: BaseTableHeaderProps;
  tableBodyProps: Omit<BaseTableBodyProps, "columnsCount"> &
    Partial<Pick<BaseTableBodyProps, "columnsCount">>;
  pagination?: BaseTablePaginationProps;
};

export function BaseTable({
  tableHeaderProps,
  tableBodyProps,
  pagination,
}: BaseTableProps) {
  return (
    <div className="space-y-3">
      <Table className="bg-inherit border-none" align="center" size="full">
        <BaseTableHeader {...tableHeaderProps} />
        <BaseTableBody
          columnsCount={tableHeaderProps.columns.length}
          {...tableBodyProps}
        />
      </Table>
      {pagination && <BaseTablePagination {...pagination} />}
    </div>
  );
}
