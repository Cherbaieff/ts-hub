import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { RichTextField } from "@/components/BaseComponents/RichTextField";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

type BaseFormRichTextFieldProps<T extends FieldValues> = {
  className?: string;
  name: Path<T>;
  label?: string;
  description?: React.ReactNode;
  placeholder?: string;
  dir?: "ltr" | "rtl";
  editable?: boolean;
  control: Control<T>;
};

export function BaseFormRichTextField<T extends FieldValues>({
  name,
  control,
  className,
  label,
  description,
  placeholder,
  dir,
  editable,
}: BaseFormRichTextFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState, formState }) => {
        const engaged = fieldState.isDirty || formState.isSubmitted;
        const showError = !!fieldState.error && engaged;

        return (
          <Field className={className} data-invalid={showError}>
            {label && <FieldLabel htmlFor={name}>{label}</FieldLabel>}

            <RichTextField
              value={field.value ?? ""}
              onChange={field.onChange}
              dir={dir}
              placeholder={placeholder}
              editable={editable}
            />

            {showError ? (
              <FieldError errors={[fieldState.error]} />
            ) : (
              description && <FieldDescription>{description}</FieldDescription>
            )}
          </Field>
        );
      }}
    />
  );
}
