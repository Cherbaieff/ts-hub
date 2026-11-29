import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { schema, type TranslationFileFormValues } from "./schema";
import { BaseForm } from "@/components/BaseComponents/BaseForm";
import { BaseFormSection } from "@/components/BaseComponents/BaseForm/BaseFormSection";
import { BaseFormInput } from "@/components/BaseComponents/BaseForm/BaseFormInput";
import { BaseDialog } from "@/components/BaseComponents/BaseDialog";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import {
  useCreateTranslationFile,
  useUpdateTranslationFile,
} from "@/api/hooks/files";
import type { TranslationFileResponseDto } from "@/api/generated/models";

const emptyValues: TranslationFileFormValues = {
  namespace: "",
};

type TranslationFileFormProps = {
  slug: string;
  projectName?: string;
  editData?: TranslationFileResponseDto;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function TranslationFileForm({
  slug,
  projectName,
  editData,
  open,
  onOpenChange,
}: TranslationFileFormProps) {
  const isEdit = Boolean(editData);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isValid, errors },
  } = useForm<TranslationFileFormValues>({
    defaultValues: emptyValues,
    mode: "onTouched",
    resolver: zodResolver(schema),
  });

  const namespace = useWatch({ control, name: "namespace" });
  const namespacePreview =
    namespace && !errors.namespace ? (
      <>
        Do not add{" "}
        <code className="font-mono text-foreground">.json</code> — it is
        added automatically. Namespace is served as{" "}
        <code className="font-mono text-foreground">{namespace}.json</code>
      </>
    ) : (
      "Do not add .json — it is added automatically."
    );

  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isModalOpen = isControlled ? open : internalOpen;

  useEffect(() => {
    if (isModalOpen && editData) {
      reset({ namespace: editData.namespace });
    }
  }, [isModalOpen, editData, reset]);

  const { mutate: createFile, isPending: isCreating } =
    useCreateTranslationFile();
  const { mutate: updateFile, isPending: isUpdating } =
    useUpdateTranslationFile();
  const isSubmitting = isCreating || isUpdating;

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
      if (!nextOpen) reset(emptyValues);
    },
    [isControlled, onOpenChange, reset],
  );

  const onSubmit = useCallback(
    (data: TranslationFileFormValues) => {
      const onSuccess = () => handleOpenChange(false);

      if (isEdit && editData) {
        updateFile(
          { slug, namespace: editData.namespace, data },
          { onSuccess },
        );
      } else {
        createFile({ slug, data }, { onSuccess });
      }
    },
    [isEdit, editData, slug, updateFile, createFile, handleOpenChange],
  );

  const isSaveDisabled = !isDirty || !isValid || isSubmitting;
  const actionLabel = isEdit ? "Rename File" : "Create File";

  return (
    <BaseDialog
      title={isEdit ? "Rename translation file" : "Create translation file"}
      description={
        isEdit ? (
          "Update the namespace of this translation file"
        ) : (
          <>
            Add a new translation file to{" "}
            <span className="text-sm font-semibold text-foreground">
              {projectName}
            </span>
          </>
        )
      }
      showCloseButton
      open={isModalOpen}
      onOpenChange={handleOpenChange}
      triggerButton={
        isEdit || isControlled ? undefined : (
          <BaseButton
            label="Add Translation File"
            size="lg"
            icon={<Plus />}
          />
        )
      }
      actionButton={
        <BaseButton
          label={actionLabel}
          type="submit"
          form="translation-file-form"
          size="lg"
          isDisabled={isSaveDisabled}
          isLoading={isSubmitting}
        />
      }
      cancelButton={
        <BaseButton label="Cancel" size="lg" variant="secondary" />
      }
    >
      <BaseForm id="translation-file-form" onSubmit={handleSubmit(onSubmit)}>
        <BaseFormSection>
          <BaseFormInput
            name="namespace"
            control={control}
            label="Namespace"
            description={namespacePreview}
            showSuccess
            inputProps={{ required: true }}
          />
        </BaseFormSection>
      </BaseForm>
    </BaseDialog>
  );
}
