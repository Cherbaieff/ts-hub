import { useProjectsControllerFindOne } from "@/api/generated/endpoints";

export const useProject = (slug: string) => {
  return useProjectsControllerFindOne(slug);
};
