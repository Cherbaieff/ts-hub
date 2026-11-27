import { useTranslationKeys } from "@/api/hooks/keys";

export const useFileHasTranslationKeys = (selectedFileId: string | null) => {
  const { data, isLoading } = useTranslationKeys(
    Number(selectedFileId),
    selectedFileId !== null,
    { page: 1 },
  );

  return {
    hasKeys: (data?.data.length ?? 0) > 0,
    isLoading,
  };
};
