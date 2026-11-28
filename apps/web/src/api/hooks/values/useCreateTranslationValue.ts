import {
  getTranslationFileKeysControllerFindAllQueryKey,
  getTranslationKeysControllerFindOneQueryKey,
  useTranslationValuesControllerCreate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";

export const useCreateTranslationValue = (translationFileId: number) => {
  const queryClient = useQueryClient();

  return useTranslationValuesControllerCreate({
    mutation: {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationKeysControllerFindOneQueryKey(
            variables.translationKeyId,
          ),
        });
        queryClient.invalidateQueries({
          queryKey:
            getTranslationFileKeysControllerFindAllQueryKey(translationFileId),
        });
      },
    },
  });
};
