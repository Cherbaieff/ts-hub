import {
  getTranslationFilesControllerFindAllQueryKey,
  getTranslationFilesControllerFindOneQueryKey,
  useTranslationFilesControllerUpdate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useUpdateTranslationFile = () => {
  const queryClient = useQueryClient();
  return useTranslationFilesControllerUpdate({
    mutation: {
      meta: { errorMessage: "Something went wrong updating file" },
      onSuccess: async (_, variables) => {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: getTranslationFilesControllerFindOneQueryKey(
              variables.slug,
              variables.namespace,
            ),
          }),
          queryClient.invalidateQueries({
            queryKey: getTranslationFilesControllerFindAllQueryKey(
              variables.slug,
            ),
          }),
        ]);
        toast.success("The translation file has been successfully updated.");
      },
    },
  });
};
