import { useState, type ReactNode } from "react";
import { Archive, ClipboardList, Link2, Pencil } from "lucide-react";
import { toast } from "sonner";
import type { TranslationKeyResponseDto } from "@/api/generated/models";
import { TranslationValueResponseDtoLocale } from "@/api/generated/models";
import { useArchiveTranslationKey } from "@/api/hooks/keys";
import { BaseAlertDialog } from "@/components/BaseComponents/BaseAlertDialog";
import { toPlainText } from "@/components/BaseComponents/RichTextField/serialization/toPlainText";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getLocaleLabel } from "@/lib/locales";
import { getTranslationText } from "../../../helpers/table-translation-keys-config";

type TranslationRowActionsProps = {
  projectSlug: string;
  fileNamespace: string;
  translationKey: TranslationKeyResponseDto;
  selectedLocale: TranslationValueResponseDtoLocale;
  onEdit: () => void;
};

type RowAction = {
  label: string;
  icon: ReactNode;
  onClick: () => void;
};

export function TranslationRowActions({
  projectSlug,
  fileNamespace,
  translationKey,
  selectedLocale,
  onEdit,
}: TranslationRowActionsProps) {
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const { mutate: archiveKey, isPending: isArchiving } =
    useArchiveTranslationKey(translationKey.translationFileId);

  const handleCopyForTicket = async () => {
    const englishText = getTranslationText(
      translationKey,
      TranslationValueResponseDtoLocale["en-US"],
    );
    const selectedText = getTranslationText(translationKey, selectedLocale);

    const block = [
      `File: ${fileNamespace}`,
      `Key path: ${translationKey.path.join(" › ")}`,
      `${getLocaleLabel(TranslationValueResponseDtoLocale["en-US"])}: ${
        englishText ? toPlainText(englishText) : "—"
      }`,
      `${getLocaleLabel(selectedLocale)}: ${
        selectedText ? toPlainText(selectedText) : "—"
      }`,
    ].join("\n");

    await navigator.clipboard.writeText(block);
    toast.success("Copied");
  };

  const handleCopyLink = async () => {
    const url = new URL(
      `/projects/${projectSlug}/translations`,
      window.location.origin,
    );
    url.searchParams.set("file", String(translationKey.translationFileId));
    url.searchParams.set("keyId", String(translationKey.id));

    await navigator.clipboard.writeText(url.toString());
    toast.success("Link copied");
  };

  const handleConfirmArchive = () => {
    archiveKey(
      { id: translationKey.id },
      { onSuccess: () => setIsArchiveOpen(false) },
    );
  };

  const actions: RowAction[] = [
    { label: "Edit", icon: <Pencil />, onClick: onEdit },
    {
      label: "Copy for ticket",
      icon: <ClipboardList />,
      onClick: handleCopyForTicket,
    },
    { label: "Copy link", icon: <Link2 />, onClick: handleCopyLink },
    {
      label: "Archive",
      icon: <Archive />,
      onClick: () => setIsArchiveOpen(true),
    },
  ];

  return (
    <>
      <TooltipProvider>
        <div className="flex items-center justify-end gap-1">
          {actions.map((action) => (
            <Tooltip key={action.label}>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={action.label}
                    onClick={action.onClick}
                  >
                    {action.icon}
                  </Button>
                }
              />
              <TooltipContent>{action.label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>

      <BaseAlertDialog
        title="Archive translation key"
        description="This translation key and its translations will be archived and hidden from this list."
        descriptionVariant="destructive"
        confirmLabel="Archive"
        cancelLabel="Cancel"
        isLoading={isArchiving}
        open={isArchiveOpen}
        onOpenChange={setIsArchiveOpen}
        onSuccess={handleConfirmArchive}
      />
    </>
  );
}
