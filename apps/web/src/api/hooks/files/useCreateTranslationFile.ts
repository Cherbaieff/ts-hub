import {
  getTranslationFilesControllerFindAllQueryKey,
  useTranslationFilesControllerCreate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateTranslationFile = () => {
  const queryClient = useQueryClient();

  return useTranslationFilesControllerCreate({
    mutation: {
      meta: {
        errorMessage: "Failed to create translation file",
      },
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(
            variables.slug,
          ),
        });
        toast.success("The translation file has been created successfully");
      },
    },
  });
};
