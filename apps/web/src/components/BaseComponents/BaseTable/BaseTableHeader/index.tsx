import { cn } from "cn";
import { TableHeader, TableRow, TableHead } from "@/components/ui/table";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { CircleHelp } from "lucide-react";
import type { ReactNode } from "react";

export type BaseTableHeaderColumn = {
  id: string;
  text: string;
  icon?: ReactNode;
  tooltip?: ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
};

type BaseTableHeaderProps = {
  columns: BaseTableHeaderColumn[];
};

export function BaseTableHeader({ columns }: BaseTableHeaderProps) {
  return (
    <TableHeader>
      <TableRow>
        {columns.map((column) => (
          <TableHead
            key={column.id}
            className={cn(
              column.align === "right" && "text-right",
              column.align === "center" && "text-center",
              column.className,
            )}
          >
            <span className="inline-flex items-center gap-1.5 text-md font-bold">
              {column.icon}
              {column.text}
              {column.tooltip && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <CircleHelp className="size-3.5 text-muted-foreground" />
                      }
                    />
                    <TooltipContent>{column.tooltip}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </span>
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}
