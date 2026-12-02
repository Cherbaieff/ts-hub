import {
  getPublicationControllerGetUnpublishedChangesQueryKey,
  getTranslationFilesControllerFindAllQueryKey,
  usePublicationControllerPublishTranslations,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const usePublishTranslationFile = () => {
  const queryClient = useQueryClient();

  return usePublicationControllerPublishTranslations({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(
            variables.slug,
          ),
        });
        queryClient.invalidateQueries({
          queryKey: getPublicationControllerGetUnpublishedChangesQueryKey(
            variables.slug,
            variables.namespace,
          ),
        });
        toast.success(
          `Published ${data.localesPublished} locale${
            data.localesPublished === 1 ? "" : "s"
          }`,
        );
      },
    },
  });
};
