import { useEffect, useState } from "react";
import { Trash } from "lucide-react";
import type { ProjectResponseDto } from "@/api/generated/models";
import { useTranslationFiles } from "@/api/hooks/files/useTranslationFiles";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

type DeleteProjectDialogProps = {
  project: ProjectResponseDto | null;
  isLoading?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export function DeleteProjectDialog({
  project,
  isLoading = false,
  onOpenChange,
  onConfirm,
}: DeleteProjectDialogProps) {
  const [confirmed, setConfirmed] = useState(false);
  const open = Boolean(project);

  useEffect(() => {
    if (!open) setConfirmed(false);
  }, [open]);

  const { data: files } = useTranslationFiles(project?.slug ?? "", open);
  const filesCount = files?.length ?? 0;
  const publishedCount =
    files?.filter((file) => file.publishedAt).length ?? 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="px-4 py-6 data-[size=default]:max-w-md data-[size=default]:sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogMedia className="rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/30">
            <Trash />
          </AlertDialogMedia>
          <AlertDialogTitle className="text-lg font-bold">
            Delete project?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
          <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            This will permanently delete
          </p>
          <div className="flex items-center justify-between">
            <span>Translation files</span>
            <span className="font-semibold">{filesCount}</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span>
              Published versions{" "}
              <span className="text-muted-foreground">
                (apps will stop receiving them)
              </span>
            </span>
            <span className="font-semibold">{publishedCount}</span>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Checkbox
            id="confirm-delete-project"
            checked={confirmed}
            onCheckedChange={setConfirmed}
            className="mt-0.5 border-destructive/40 data-checked:border-destructive data-checked:bg-destructive data-checked:text-white"
          />
          <Label htmlFor="confirm-delete-project" className="font-normal">
            I understand that this project and all its translations will be
            deleted
          </Label>
        </div>

        <AlertDialogFooter className="-mb-6">
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={!confirmed || isLoading}
            onClick={onConfirm}
          >
            {isLoading && <Spinner />}
            Delete project
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
