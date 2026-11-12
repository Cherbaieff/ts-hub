import type { ReactElement, ReactNode } from "react";
import { cn } from "cn";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";

type BaseAlertDialogProps = {
  title: string;
  description: ReactNode;
  descriptionVariant?: "default" | "destructive";
  confirmLabel?: string;
  cancelLabel?: string;
  onSuccess: () => void;
  onCancel?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  isLoading?: boolean;
};

export function BaseAlertDialog({
  title,
  description,
  descriptionVariant = "default",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onSuccess,
  onCancel,
  open,
  onOpenChange,
  trigger,
  isLoading = false,
}: BaseAlertDialogProps) {
  const isDestructive = descriptionVariant === "destructive";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger render={trigger} />}

      <AlertDialogContent className="px-4 py-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="mb-4 text-lg font-bold">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription
            className={cn(isDestructive && "text-destructive")}
          >
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="-mb-6">
          <AlertDialogCancel onClick={onCancel} disabled={isLoading}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={isDestructive ? "destructive" : "default"}
            onClick={onSuccess}
            disabled={isLoading}
          >
            {isLoading && <Spinner />}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
