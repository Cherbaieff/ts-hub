import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import type { TranslationFileResponseDto } from "@/api/generated/models";
import type { BaseSelectOption } from "@/components/BaseComponents/BaseSelect";

export const useSelectedTranslationFile = (
  files: TranslationFileResponseDto[] | undefined,
  lastSelectedFileId: string | null,
  setLastSelectedFileId: (fileId: string | null) => void,
) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedFileId = searchParams.get("file");

  const fileOptions: BaseSelectOption[] = (files ?? []).map((file) => ({
    value: String(file.id),
    label: file.namespace,
  }));

  useEffect(() => {
    if (!files) return;

    const isSelectedFileValid = files.some(
      (file) => String(file.id) === selectedFileId,
    );
    if (isSelectedFileValid) {
      if (selectedFileId !== lastSelectedFileId) {
        setLastSelectedFileId(selectedFileId);
      }
      return;
    }

    const isRememberedFileValid = files.some(
      (file) => String(file.id) === lastSelectedFileId,
    );
    const nextFileId = isRememberedFileValid
      ? lastSelectedFileId
      : files.length
        ? String(files[0].id)
        : null;

    if (nextFileId === selectedFileId) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextFileId) {
          next.set("file", nextFileId);
        } else {
          next.delete("file");
        }
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  }, [
    files,
    selectedFileId,
    lastSelectedFileId,
    setLastSelectedFileId,
    setSearchParams,
  ]);

  const handleFileChange = (fileId: string | null) => {
    setLastSelectedFileId(fileId);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (fileId) {
          next.set("file", fileId);
        } else {
          next.delete("file");
        }
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  };

  return { selectedFileId, fileOptions, handleFileChange };
};
