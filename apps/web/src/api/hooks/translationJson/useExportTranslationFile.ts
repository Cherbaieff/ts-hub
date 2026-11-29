import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { axiosInstance } from "@/api/axios-instance";
import type { TranslationValueResponseDtoLocale } from "@/api/generated/models";

function extractFilename(
  contentDisposition: string | undefined,
  fallback: string,
) {
  const match = contentDisposition?.match(/filename="?([^"]+)"?/);
  return match?.[1] ?? fallback;
}

async function extractErrorMessage(error: unknown): Promise<string> {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;

    if (data instanceof Blob) {
      try {
        const parsed = JSON.parse(await data.text());
        if (typeof parsed?.message === "string") return parsed.message;
      } catch {}
    }

    if (error.response?.status === 404) {
      return "The file was not found.";
    }
  }

  return "Something went wrong exporting the file.";
}

export const useExportTranslationFile = () => {
  const [isExporting, setIsExporting] = useState(false);

  const exportFile = async (
    slug: string,
    namespace: string,
    locale: TranslationValueResponseDtoLocale,
  ) => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const response = await axiosInstance.get(
        `/api/projects/${slug}/files/${namespace}/export`,
        { params: { locale }, responseType: "blob" },
      );

      const filename = extractFilename(
        response.headers["content-disposition"],
        `${namespace.replace(/\.json$/i, "")}.${locale}.json`,
      );

      const url = URL.createObjectURL(response.data as Blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);

      toast.success(`Downloaded ${filename}`);
    } catch (error) {
      const message = await extractErrorMessage(error);
      toast.error(message, {
        action: {
          label: "Retry",
          onClick: () => exportFile(slug, namespace, locale),
        },
      });
    } finally {
      setIsExporting(false);
    }
  };

  return { isExporting, exportFile };
};
