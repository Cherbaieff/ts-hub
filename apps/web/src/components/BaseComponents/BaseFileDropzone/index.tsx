import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Braces } from "lucide-react";
import { cn } from "cn";
import {
  Attachment,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
} from "@/components/ui/attachment";

type BaseFileDropzoneProps = {
  file: File | null;
  fileDescription?: string;
  error?: string | null;
  accept?: string;
  acceptHint?: string;
  onFileSelected: (file: File) => void;
  className?: string;
};

export function BaseFileDropzone({
  file,
  fileDescription,
  error,
  accept = ".json",
  acceptHint = "Only .json · up to 10 MB",
  onFileSelected,
  className,
}: BaseFileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (selected) onFileSelected(selected);
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => setIsDraggingOver(false);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDraggingOver(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped) onFileSelected(dropped);
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={handleInputChange}
      />

      {error ? (
        <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-destructive/40 bg-destructive/5 px-6 py-8 text-center">
          <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <Braces className="size-5" />
          </div>
          <p className="mt-1 text-sm font-medium text-destructive">
            Cannot read this file
          </p>
          <p className="text-sm text-muted-foreground">{error}</p>
          <p className="text-xs text-muted-foreground">{acceptHint}</p>
          <button
            type="button"
            onClick={openPicker}
            className="mt-2 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            Choose another file
          </button>
        </div>
      ) : file ? (
        <Attachment state="done" className="w-full min-w-0">
          <AttachmentMedia>
            <Braces />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>{file.name}</AttachmentTitle>
            {fileDescription && (
              <AttachmentDescription>{fileDescription}</AttachmentDescription>
            )}
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              variant="outline"
              size="sm"
              className="w-auto px-2.5"
              onClick={openPicker}
            >
              Replace
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={openPicker}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") openPicker();
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-border bg-card px-6 py-8 text-center transition-colors",
            isDraggingOver && "border-primary bg-primary/5",
          )}
        >
          <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
            <Braces className="size-5" />
          </div>
          <p className="mt-1 text-sm font-medium text-foreground">
            {isDraggingOver ? "Release to upload" : "Drop a .json file here"}
          </p>
          {!isDraggingOver && (
            <p className="text-sm text-muted-foreground">
              or{" "}
              <span className="text-primary underline underline-offset-2">
                browse
              </span>{" "}
              your computer
            </p>
          )}
          <p className="text-xs text-muted-foreground">{acceptHint}</p>
        </div>
      )}
    </div>
  );
}
