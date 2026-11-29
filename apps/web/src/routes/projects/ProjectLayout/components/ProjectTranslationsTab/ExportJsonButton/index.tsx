import { cn } from "cn";
import { useExportTranslationFile } from "@/api/hooks/translationJson";
import type { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { BaseDownloadButton } from "@/components/BaseComponents/BaseDownloadButton";

type ExportJsonButtonProps = {
  slug: string;
  namespace: string | undefined;
  locale: TranslationValueResponseDtoLocale;
  className?: string;
};

export function ExportJsonButton({
  slug,
  namespace,
  locale,
  className,
}: ExportJsonButtonProps) {
  const { isExporting, exportFile } = useExportTranslationFile();

  const handleClick = () => {
    if (!namespace) return;
    exportFile(slug, namespace, locale);
  };

  return (
    <BaseDownloadButton
      label="Export"
      downloadingLabel="Exporting…"
      isDownloading={isExporting}
      isDisabled={!namespace}
      onClick={handleClick}
      className={cn("shrink-0", className)}
    />
  );
}
