import { useForm, useWatch } from "react-hook-form";
import type { ProjectFormValues } from "./schema";
import { schema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { BaseForm } from "@/components/BaseComponents/BaseForm";
import { BaseFormSection } from "@/components/BaseComponents/BaseForm/BaseFormSection";
import { BaseFormInput } from "@/components/BaseComponents/BaseForm/BaseFormInput";
import { BaseFormTextarea } from "@/components/BaseComponents/BaseForm/BaseFormTextarea";
import { BaseDialog } from "@/components/BaseComponents/BaseDialog";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { Plus } from "lucide-react";
import { useCreateProject, useUpdateProject } from "@/api/hooks/projects";
import type { ProjectResponseDto } from "@/api/generated/models";
import { useCallback, useEffect, useState } from "react";

const emptyValues: ProjectFormValues = {
  name: "",
  slug: "",
  description: "",
};

type ProjectFormProps = {
  editData?: ProjectResponseDto;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function ProjectForm({
  editData,
  open,
  onOpenChange,
}: ProjectFormProps = {}) {
  const isEdit = Boolean(editData);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isValid, errors },
  } = useForm<ProjectFormValues>({
    defaultValues: emptyValues,
    mode: "onTouched",
    resolver: zodResolver(schema),
  });

  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isModalOpen = isControlled ? open : internalOpen;

  useEffect(() => {
    if (isModalOpen && editData) {
      reset({
        name: editData.name,
        slug: editData.slug,
        description: editData.description ?? "",
      });
    }
  }, [isModalOpen, editData, reset]);

  const slug = useWatch({ control, name: "slug" });
  const slugPreview =
    slug && !errors.slug ? (
      <>
        Your API path will be{" "}
        <code className="font-mono text-foreground">
          /api/{slug}/filename.json
        </code>
      </>
    ) : undefined;

  const { mutate: createProject, isPending: isProjectCreating } =
    useCreateProject();
  const { mutate: updateProject, isPending: isProjectUpdating } =
    useUpdateProject();
  const isSubmitting = isProjectCreating || isProjectUpdating;

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
      if (!nextOpen) reset(emptyValues);
    },
    [isControlled, onOpenChange, reset],
  );

  const onSubmit = useCallback(
    (data: ProjectFormValues) => {
      const onSuccess = () => handleOpenChange(false);

      if (isEdit && editData) {
        updateProject({ slug: editData.slug, data }, { onSuccess });
      } else {
        createProject({ data }, { onSuccess });
      }
    },
    [isEdit, editData, updateProject, createProject, handleOpenChange],
  );

  const isSaveDisabled = !isDirty || !isValid || isSubmitting;
  const actionLabel = isEdit ? "Update Project" : "Create Project";

  return (
    <BaseDialog
      title={isEdit ? "Update Project" : "Create Project"}
      description={
        isEdit
          ? "Update the project details"
          : "Add a new project for managing translations"
      }
      showCloseButton
      open={isModalOpen}
      onOpenChange={handleOpenChange}
      triggerButton={
        isEdit ? undefined : (
          <BaseButton label="Create Project" size="lg" icon={<Plus />} />
        )
      }
      actionButton={
        <BaseButton
          label={actionLabel}
          type="submit"
          form="project-form"
          size="lg"
          isDisabled={isSaveDisabled}
          isLoading={isSubmitting}
        />
      }
      cancelButton={<BaseButton label="Cancel" size="lg" variant="secondary" />}
    >
      <BaseForm id="project-form" onSubmit={handleSubmit(onSubmit)}>
        <BaseFormSection>
          <BaseFormInput
            name="name"
            control={control}
            label="Project name"
            showSuccess
            inputProps={{
              required: true,
            }}
          />

          <BaseFormInput
            name="slug"
            control={control}
            label="Slug"
            description={slugPreview ?? "Unique identifier for the project."}
            showSuccess
            inputProps={{
              required: true,
            }}
          />

          <BaseFormTextarea
            name="description"
            control={control}
            label="Description (optional)"
            textareaProps={{
              placeholder: "Type your message in here",
            }}
          />
        </BaseFormSection>
      </BaseForm>
    </BaseDialog>
  );
}
