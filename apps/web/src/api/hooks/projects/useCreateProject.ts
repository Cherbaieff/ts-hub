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
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getProjectsControllerFindAllQueryKey(),
        });
        toast.success("The project has been successfully created.");
      },
      onError: () => {
        toast.error("Something went wrong creating project");
      },
    },
  });
};
