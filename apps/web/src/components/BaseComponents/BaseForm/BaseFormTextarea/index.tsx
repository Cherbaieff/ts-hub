import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

type BaseFormTextareaProps<T extends FieldValues> = {
  className?: string;
  name: Path<T>;
  label?: string;
  description?: string;
  control: Control<T>;
  textareaProps?: React.ComponentProps<typeof Textarea>;
};

export function BaseFormTextarea<T extends FieldValues>({
  name,
  control,
  className,
  textareaProps,
  label,
  description,
}: BaseFormTextareaProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field className={className} data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel htmlFor={textareaProps?.id ?? name}>{label}</FieldLabel>
          )}

          {description && <FieldDescription>{description}</FieldDescription>}
          <Textarea
            {...textareaProps}
            {...field}
            id={textareaProps?.id ?? name}
            aria-invalid={fieldState.invalid}
            value={field.value ?? ""}
          />

          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
