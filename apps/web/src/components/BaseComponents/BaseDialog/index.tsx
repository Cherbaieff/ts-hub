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
  description?: string;
  children: React.ReactNode;
  cancelButton?: React.ReactElement;
  actionButton: React.ReactElement;
  triggerButton: React.ReactElement;
  showCloseButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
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
}: DialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={triggerButton}></DialogTrigger>
      <DialogContent
        className="sm:max-w-lg px-4 py-6"
        showCloseButton={showCloseButton}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        <DialogFooter>
          {cancelButton && <DialogClose render={cancelButton}></DialogClose>}
          {actionButton && actionButton}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
