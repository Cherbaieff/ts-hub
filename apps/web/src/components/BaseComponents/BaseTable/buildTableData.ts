import type { BaseTableCell, BaseTableRow } from "./types";

export type BuildTableRowConfig<T> = {
  getId: (item: T) => string | number;
  getCells: (item: T) => BaseTableCell[];
  onRowClick?: (item: T) => void;
  getRowClassName?: (item: T) => string | undefined;
};

export const buildTableData = <T>(
  items: T[] = [],
  config: BuildTableRowConfig<T>,
): BaseTableRow[] =>
  items.map((item) => ({
    id: config.getId(item),
    cells: config.getCells(item),
    onClick: config.onRowClick ? () => config.onRowClick!(item) : undefined,
    className: config.getRowClassName?.(item),
  }));
