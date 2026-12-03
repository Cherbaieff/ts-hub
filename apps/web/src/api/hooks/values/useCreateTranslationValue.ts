import {
  getPublicationControllerGetUnpublishedChangesQueryKey,
  getTranslationFileKeysControllerFindAllQueryKey,
  getTranslationFilesControllerFindAllQueryKey,
  getTranslationKeysControllerFindOneQueryKey,
  useTranslationValuesControllerCreate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";

export const useCreateTranslationValue = (
  translationFileId: number,
  slug: string,
  namespace: string,
) => {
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
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(slug),
        });
        queryClient.invalidateQueries({
          queryKey: getPublicationControllerGetUnpublishedChangesQueryKey(
            slug,
            namespace,
          ),
        });
      },
    },
  });
};
