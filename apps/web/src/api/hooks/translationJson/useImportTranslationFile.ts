import { useQueryClient } from "@tanstack/react-query";
import {
  getTranslationFilesControllerFindAllQueryKey,
  useTranslationJsonControllerImportTranslationJson,
} from "@/api/generated/endpoints";

export const useImportTranslationFile = () => {
  const queryClient = useQueryClient();

  return useTranslationJsonControllerImportTranslationJson({
    mutation: {
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(
            variables.slug,
          ),
        });
      },
    },
  });
};
