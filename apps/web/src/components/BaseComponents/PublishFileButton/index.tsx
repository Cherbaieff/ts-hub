import { useState, type ComponentProps } from "react";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseCheckbox } from "@/components/BaseComponents/BaseCheckbox";
import { BaseDialog } from "@/components/BaseComponents/BaseDialog";
import { TranslationFileResponseDtoPublicationStatus } from "@/api/generated/models";
import { usePublishTranslationFile } from "@/api/hooks/publication";

type PublishFileButtonProps = {
  slug: string;
  namespace: string;
  publicationStatus: TranslationFileResponseDtoPublicationStatus;
  label?: string;
  variant?: ComponentProps<typeof BaseButton>["variant"];
  size?: ComponentProps<typeof BaseButton>["size"];
  className?: string;
};

export function PublishFileButton({
  slug,
  namespace,
  publicationStatus,
  label = "Publish",
  variant = "default",
  size = "lg",
  className,
}: PublishFileButtonProps) {
  const { mutate: publish, isPending } = usePublishTranslationFile();
  const isPublished =
    publicationStatus === TranslationFileResponseDtoPublicationStatus.PUBLISHED;

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const handleOpenChange = (open: boolean) => {
    setIsConfirmOpen(open);
    if (!open) setIsConfirmed(false);
  };

  const handlePublish = () => {
    publish(
      { slug, namespace },
      { onSuccess: () => setIsConfirmOpen(false) },
    );
  };

  return (
    <>
      <BaseButton
        label={isPublished ? "Published" : label}
        variant={variant}
        size={size}
        isDisabled={isPublished}
        onClick={() => setIsConfirmOpen(true)}
        className={className}
      />

      <BaseDialog
        title="Publish Translation File"
        description={
          <>
            This replaces the currently published version of{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
              {namespace}
            </code>{" "}
            with the latest draft keys and values, for every locale.
            Publishing has no history — this can&apos;t be undone.
          </>
        }
        open={isConfirmOpen}
        onOpenChange={handleOpenChange}
        cancelButton={
          <BaseButton label="Cancel" variant="secondary" isDisabled={isPending} />
        }
        actionButton={
          <BaseButton
            label={isPending ? "Publishing…" : "Publish"}
            isLoading={isPending}
            isDisabled={!isConfirmed || isPending}
            onClick={handlePublish}
          />
        }
      >
        <BaseCheckbox
          id={`publish-confirm-${slug}-${namespace}`}
          checked={isConfirmed}
          onCheckedChange={setIsConfirmed}
          label="I understand this overwrites the current published file."
        />
      </BaseDialog>
    </>
  );
}
