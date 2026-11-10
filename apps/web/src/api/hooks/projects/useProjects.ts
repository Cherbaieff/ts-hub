import { useProjectsControllerFindAll } from "@/api/generated/endpoints";

export const useProjects = () => {
  return useProjectsControllerFindAll();
};
