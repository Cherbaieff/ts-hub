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
import { useCreateProject } from "@/api/hooks/projects";
import { useCallback, useState } from "react";

export function ProjectForm() {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, isValid, errors },
  } = useForm<ProjectFormValues>({
    defaultValues: {
      name: "",
      slug: "",
      description: "",
    },
    mode: "onTouched",
    resolver: zodResolver(schema),
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  const slug = useWatch({ control, name: "slug" });
  const slugPreview =
    slug && !errors.slug ? (
      <>
        Your API path will be{" "}
        <code className="font-mono text-foreground">/api/{slug}/filename.json</code>
      </>
    ) : undefined;

  const { mutateAsync: createProject, isPending: isProjectCreating } =
    useCreateProject();

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsModalOpen(open);
      if (!open) reset();
    },
    [reset],
  );

  const onSubmit = useCallback(
    (data: ProjectFormValues) => {
      createProject(
        { data },
        {
          onSuccess: () => {
            handleOpenChange(false);
          },
        },
      );
    },
    [createProject, handleOpenChange],
  );

  const isSaveDisabled = !isDirty || !isValid || isProjectCreating;
  return (
    <BaseDialog
      title="Create Project"
      description="Add a new project for managing translations"
      showCloseButton
      open={isModalOpen}
      onOpenChange={handleOpenChange}
      triggerButton={
        <BaseButton label="Create Project" size="lg" icon={<Plus />} />
      }
      actionButton={
        <BaseButton
          label="Create Project"
          type="submit"
          form="project-form"
          size="lg"
          isDisabled={isSaveDisabled}
          isLoading={isProjectCreating}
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
