import {
  useProjectsControllerUpdate,
  getProjectsControllerFindOneQueryKey,
  getProjectsControllerFindAllQueryKey,
} from "@/api/generated/endpoints";

import { useQueryClient } from "@tanstack/react-query";

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useProjectsControllerUpdate({
    mutation: {
      onSuccess: async (_, variables) => {
        await Promise.all([
          (queryClient.invalidateQueries({
            queryKey: getProjectsControllerFindOneQueryKey(variables.slug),
          }),
          queryClient.invalidateQueries({
            queryKey: getProjectsControllerFindAllQueryKey(),
          })),
        ]);
      },
    },
  });
};
