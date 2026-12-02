import type { ReactNode } from "react";
import type {
  ProjectResponseDto,
  TranslationFileResponseDto,
  TranslationValueResponseDtoLocale,
} from "@/api/generated/models";

export type ProjectTranslationsViewProps = {
  project: ProjectResponseDto;
  isFilesLoading: boolean;
  selectedFileId: string | null;
  selectedFile: TranslationFileResponseDto | undefined;
  jsonLocale: TranslationValueResponseDtoLocale;
  handleJsonLocaleChange: (locale: TranslationValueResponseDtoLocale) => void;
  fileSelect: ReactNode;
  viewToggle: ReactNode;
  exportButton: ReactNode;
  fileStatusStrip: ReactNode;
};
