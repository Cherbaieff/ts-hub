import { useOutletContext } from "react-router-dom";
import type {
  ProjectResponseDto,
  TranslationFileResponseDto,
} from "@/api/generated/models";

export type ProjectOutletContext = {
  project: ProjectResponseDto;
  files?: TranslationFileResponseDto[];
  isFilesLoading: boolean;
};

export const useProjectOutletContext = () =>
  useOutletContext<ProjectOutletContext>();
