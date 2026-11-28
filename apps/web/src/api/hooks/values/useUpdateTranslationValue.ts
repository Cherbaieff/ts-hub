import {
  getTranslationFileKeysControllerFindAllQueryKey,
  getTranslationKeysControllerFindOneQueryKey,
  useTranslationValuesControllerUpdate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";

export const useUpdateTranslationValue = (translationFileId: number) => {
  const queryClient = useQueryClient();

  return useTranslationValuesControllerUpdate({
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
