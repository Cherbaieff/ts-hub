import {
  getTranslationFilesControllerFindAllQueryKey,
  useTranslationFilesControllerDelete,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useDeleteTranslationFile = () => {
  const queryClient = useQueryClient();

  return useTranslationFilesControllerDelete({
    mutation: {
      meta: {
        errorMessage: "Something went wrong deleting the translation file",
      },
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(
            variables.slug,
          ),
        });
        toast.success("The translation file has been successfully deleted.");
      },
    },
  });
};
