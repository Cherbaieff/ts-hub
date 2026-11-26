import {
  getTranslationFilesControllerFindAllQueryKey,
  useTranslationFilesControllerCreate,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateTranslationFile = (slug: string) => {
  const queryClient = useQueryClient();

  return useTranslationFilesControllerCreate({
    mutation: {
      meta: {
        successMessage: "The translation file has been created successfully",
        errorMessage: "Failed to create translation file",
      },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getTranslationFilesControllerFindAllQueryKey(slug),
        });
        toast.success("The translation file has been created successfully");
      },
    },
  });
};
