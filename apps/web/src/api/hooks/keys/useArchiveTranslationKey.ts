import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getTranslationFileKeysControllerFindAllQueryKey,
  getTranslationFilesControllerFindAllQueryKey,
  useTranslationKeysControllerDelete,
} from "@/api/generated/endpoints";

export const useArchiveTranslationKey = (
  translationFileId: number,
  slug: string,
) => {
  const queryClient = useQueryClient();

  return useTranslationKeysControllerDelete({
    mutation: {
      meta: {
        errorMessage: "Something went wrong archiving the translation key",
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFileKeysControllerFindAllQueryKey(
            translationFileId,
          ),
        });
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(slug),
        });
        toast.success("The translation key has been archived.");
      },
    },
  });
};
