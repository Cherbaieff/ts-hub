import { cn } from "cn";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

type DialogProps = {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  cancelButton?: React.ReactElement;
  actionButton: React.ReactElement;
  triggerButton?: React.ReactElement;
  showCloseButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialFocus?: React.ComponentProps<typeof DialogContent>["initialFocus"];
  contentClassName?: string;
};

export function BaseDialog({
  title,
  description,
  children,
  cancelButton,
  triggerButton,
  actionButton,
  showCloseButton = false,
  open,
  onOpenChange,
  initialFocus,
  contentClassName,
}: DialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {triggerButton && <DialogTrigger render={triggerButton}></DialogTrigger>}
      <DialogContent
        className={cn("sm:max-w-lg px-4 pt-8", contentClassName)}
        showCloseButton={showCloseButton}
        initialFocus={initialFocus}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        <DialogFooter className="py-5">
          {cancelButton && (
            <DialogClose
              onMouseDown={(event) => event.preventDefault()}
              render={cancelButton}
            ></DialogClose>
          )}
          {actionButton && actionButton}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
