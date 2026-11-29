import { useSearchParams } from "react-router-dom";

export type TranslationsViewMode = "table" | "json";

export const useTranslationsViewMode = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const view: TranslationsViewMode =
    searchParams.get("view") === "json" ? "json" : "table";

  const setView = (nextView: TranslationsViewMode) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextView === "table") {
          next.delete("view");
        } else {
          next.set("view", nextView);
        }
        return next;
      },
      { replace: true },
    );
  };

  return { view, setView };
};
