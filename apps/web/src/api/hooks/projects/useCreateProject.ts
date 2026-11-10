import {
  useProjectsControllerCreate,
  getProjectsControllerFindAllQueryKey,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useProjectsControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getProjectsControllerFindAllQueryKey(),
        });
      },
    },
  });
};
