import {
  useProjectsControllerDelete,
  getProjectsControllerFindAllQueryKey,
} from "@/api/generated/endpoints";

import { useQueryClient } from "@tanstack/react-query";

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useProjectsControllerDelete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getProjectsControllerFindAllQueryKey(),
        });
      },
    },
  });
};
