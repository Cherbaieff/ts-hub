import { useForm } from "react-hook-form";
import type { ProjectFormValues } from "./schema";
import { schema } from "./schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { BaseForm } from "@/components/BaseComponents/BaseForm";
import { BaseFormSection } from "@/components/BaseComponents/BaseForm/BaseFormSection";
import { BaseFormInput } from "@/components/BaseComponents/BaseForm/BaseFormInput";
import { BaseFormTextarea } from "@/components/BaseComponents/BaseForm/BaseFormTextarea";

export function ProjectForm() {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty, dirtyFields, isValid },
  } = useForm<ProjectFormValues>({
    defaultValues: {
      name: "",
      slug: "",
      description: "",
    },
    resolver: zodResolver(schema),
  });
  return (
    <BaseForm onSubmit={() => console.log("test")}>
      <BaseFormSection
        title="Create a new project"
        description="Add a new project for managing translations"
      >
        <BaseFormInput
          name="name"
          control={control}
          label="Project name"
          inputProps={{
            required: true,
          }}
        />

        <BaseFormInput
          name="slug"
          control={control}
          label="Slug"
          description="Unique identifier for the project."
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
  );
}
