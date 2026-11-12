import {
  useProjectsControllerUpdate,
  getProjectsControllerFindOneQueryKey,
  getProjectsControllerFindAllQueryKey,
} from "@/api/generated/endpoints";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useProjectsControllerUpdate({
    mutation: {
      meta: { errorMessage: "Something went wrong updating project" },
      onSuccess: async (_, variables) => {
        await Promise.all([
          (queryClient.invalidateQueries({
            queryKey: getProjectsControllerFindOneQueryKey(variables.slug),
          }),
          queryClient.invalidateQueries({
            queryKey: getProjectsControllerFindAllQueryKey(),
          })),
        ]);
        toast.success("The project has been successfully updated.");
      },
    },
  });
};
