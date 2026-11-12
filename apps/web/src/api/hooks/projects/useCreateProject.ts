import {
  useProjectsControllerCreate,
  getProjectsControllerFindAllQueryKey,
} from "@/api/generated/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useProjectsControllerCreate({
    mutation: {
      meta: { errorMessage: "Something went wrong creating project" },
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getProjectsControllerFindAllQueryKey(),
        });
        toast.success("The project has been successfully created.");
      },
    },
  });
};
