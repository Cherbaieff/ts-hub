import type { ReactNode } from "react";

export type TableAlign = "left" | "center" | "right";

type TableCellBase = {
  align?: TableAlign;
  className?: string;
  icon?: ReactNode;
};

export type BaseTableColumn = TableCellBase & {
  id: string;
  text: string;
  tooltip?: ReactNode;
};

export type BaseTableCell = TableCellBase & {
  text?: string;
  content?: ReactNode;
};

export type BaseTableRow = {
  id: string | number;
  cells: BaseTableCell[];
  onClick?: () => void;
  className?: string;
};

export type BaseTablePaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};
