import { cn } from "cn";
import { TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReactNode } from "react";

export type BaseTableBodyCell = {
  content?: ReactNode;
  text?: string;
  icon?: ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
};

export type BaseTableBodyRow = {
  id: string;
  cells: BaseTableBodyCell[];
  onClick?: () => void;
};

type BaseTableBodyProps = {
  rows: BaseTableBodyRow[];
  columnsCount: number;
  emptyMessage?: ReactNode;
  isLoading?: boolean;
  skeletonRows?: number;
};

export function BaseTableBody({
  rows,
  columnsCount,
  emptyMessage = "No data",
  isLoading = false,
  skeletonRows = 5,
}: BaseTableBodyProps) {
  if (isLoading) {
    return (
      <TableBody>
        {Array.from({ length: skeletonRows }).map((_, rowIndex) => (
          <TableRow key={rowIndex}>
            {Array.from({ length: columnsCount }).map((_, cellIndex) => (
              <TableCell key={cellIndex}>
                <Skeleton className="h-4 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    );
  }

  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow>
          <TableCell
            colSpan={columnsCount}
            className="h-24 text-center text-muted-foreground"
          >
            {emptyMessage}
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }

  return (
    <TableBody>
      {rows.map((row) => (
        <TableRow
          key={row.id}
          onClick={row.onClick}
          className={cn(row.onClick && "cursor-pointer")}
        >
          {row.cells.map((cell, index) => (
            <TableCell
              key={index}
              className={cn(
                cell.align === "right" && "text-right",
                cell.align === "center" && "text-center",
                cell.className,
              )}
            >
              {cell.content ?? (
                <span className="inline-flex items-center gap-1.5">
                  {cell.icon}
                  {cell.text}
                </span>
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
}
