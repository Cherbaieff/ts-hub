import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { BaseTablePaginationProps } from "../types";

export function BaseTablePagination({
  page,
  totalPages,
  onPageChange,
}: BaseTablePaginationProps) {
  const isPreviousDisabled = page <= 1;
  const isNextDisabled = page >= totalPages;

  const handleNavigate =
    (target: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      if (target < 1 || target > totalPages || target === page) return;
      onPageChange(target);
    };

  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={isPreviousDisabled}
              className={
                isPreviousDisabled
                  ? "pointer-events-none opacity-50"
                  : undefined
              }
              onClick={handleNavigate(page - 1)}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={isNextDisabled}
              className={
                isNextDisabled ? "pointer-events-none opacity-50" : undefined
              }
              onClick={handleNavigate(page + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
