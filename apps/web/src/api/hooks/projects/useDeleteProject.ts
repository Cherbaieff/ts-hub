import {
  useProjectsControllerDelete,
  getProjectsControllerFindAllQueryKey,
} from "@/api/generated/endpoints";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useProjectsControllerDelete({
    mutation: {
      meta: { errorMessage: "Something went wrong deleting project" },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getProjectsControllerFindAllQueryKey(),
        });
        toast.success("The project has been successfully deleted.");
      },
    },
  });
};
