import { Table } from "@/components/ui/table";
import { BaseTableHeader, type BaseTableHeaderProps } from "./BaseTableHeader";
import { BaseTableBody, type BaseTableBodyProps } from "./BaseTableBody";

type BaseTableProps = {
  tableHeaderProps: BaseTableHeaderProps;
  tableBodyProps: Omit<BaseTableBodyProps, "columnsCount"> &
    Partial<Pick<BaseTableBodyProps, "columnsCount">>;
};

export function BaseTable({
  tableHeaderProps,
  tableBodyProps,
}: BaseTableProps) {
  return (
    <Table className="bg-inherit border-none" align="center" size="full">
      <BaseTableHeader {...tableHeaderProps} />
      <BaseTableBody
        columnsCount={tableHeaderProps.columns.length}
        {...tableBodyProps}
      />
    </Table>
  );
}
