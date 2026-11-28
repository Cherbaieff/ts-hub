import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export const usePaginationParams = (page: number, totalPages?: number) => {
  const [, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (!totalPages || page <= totalPages) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("page", String(totalPages));
        return next;
      },
      { replace: true },
    );
  }, [page, totalPages, setSearchParams]);

  const handlePageChange = (nextPage: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("page", String(nextPage));
        return next;
      },
      { replace: true },
    );
  };

  return { handlePageChange };
};
