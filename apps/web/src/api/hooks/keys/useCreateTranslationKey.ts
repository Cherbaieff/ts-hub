import {
  getTranslationFileKeysControllerFindAllQueryKey,
  getTranslationFilesControllerFindAllQueryKey,
  useTranslationFileKeysControllerCreate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";

export const useCreateTranslationKey = (slug: string) => {
  const queryClient = useQueryClient();

  return useTranslationFileKeysControllerCreate({
    mutation: {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFileKeysControllerFindAllQueryKey(
            variables.translationFileId,
          ),
        });
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(slug),
        });
      },
    },
  });
};
