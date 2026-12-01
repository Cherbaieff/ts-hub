import { useState } from "react";
import { ChevronDown, Upload } from "lucide-react";
import { cn } from "cn";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseDropdownMenu } from "@/components/BaseComponents/BaseDropdownMenu";
import { ImportNewFileForm } from "@/components/forms/ImportNewFileForm";
import { ImportAddLanguageForm } from "@/components/forms/ImportAddLanguageForm";
import { useTranslationFiles } from "@/api/hooks/files";

type ImportFileMenuButtonProps = {
  slug: string;
  projectName?: string;
  defaultNamespace?: string;
  className?: string;
};

export function ImportFileMenuButton({
  slug,
  projectName,
  defaultNamespace,
  className,
}: ImportFileMenuButtonProps) {
  const { data: files } = useTranslationFiles(slug);
  const hasFiles = (files?.length ?? 0) > 0;

  const [isNewFileOpen, setIsNewFileOpen] = useState(false);
  const [isAddLanguageOpen, setIsAddLanguageOpen] = useState(false);

  return (
    <>
      <BaseDropdownMenu
        contentClassName="w-80"
        trigger={
          <BaseButton
            label={
              <>
                Import
                <ChevronDown className="size-3.5" />
              </>
            }
            icon={<Upload />}
            variant="secondary"
            className={cn("shrink-0 gap-1.5", className)}
          />
        }
      >
        <DropdownMenuItem
          className="flex-col items-start gap-0.5 whitespace-normal py-2"
          onClick={() => setIsNewFileOpen(true)}
        >
          <span className="font-medium text-foreground">
            New file (English)
          </span>
          <span className="text-xs text-muted-foreground">
            Create a file with keys from an English JSON
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex-col items-start gap-0.5 whitespace-normal py-2"
          disabled={!hasFiles}
          onClick={() => setIsAddLanguageOpen(true)}
        >
          <span className="font-medium text-foreground">Add language</span>
          <span className="text-xs text-muted-foreground">
            Add values to the keys of an existing file
          </span>
        </DropdownMenuItem>
      </BaseDropdownMenu>

      <ImportNewFileForm
        slug={slug}
        projectName={projectName}
        open={isNewFileOpen}
        onOpenChange={setIsNewFileOpen}
      />

      <ImportAddLanguageForm
        slug={slug}
        projectName={projectName}
        defaultNamespace={defaultNamespace}
        open={isAddLanguageOpen}
        onOpenChange={setIsAddLanguageOpen}
      />
    </>
  );
}
