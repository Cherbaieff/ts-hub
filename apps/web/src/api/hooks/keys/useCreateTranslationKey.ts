import {
  getTranslationFileKeysControllerFindAllQueryKey,
  useTranslationFileKeysControllerCreate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";

export const useCreateTranslationKey = () => {
  const queryClient = useQueryClient();

  return useTranslationFileKeysControllerCreate({
    mutation: {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFileKeysControllerFindAllQueryKey(
            variables.translationFileId,
          ),
        });
      },
    },
  });
};
