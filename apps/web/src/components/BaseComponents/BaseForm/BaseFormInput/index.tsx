import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

type BaseFormInputProps<T extends FieldValues> = {
  className?: string;
  name: Path<T>;
  label?: string;
  description?: string;
  control: Control<T>;
  inputProps?: React.ComponentProps<typeof Input>;
};

export function BaseFormInput<T extends FieldValues>({
  name,
  control,
  className,
  inputProps,
  label,
  description,
}: BaseFormInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field className={className} data-invalid={fieldState.invalid}>
          {label && (
            <FieldLabel htmlFor={inputProps?.id ?? name}>{label}</FieldLabel>
          )}

          <Input
            {...inputProps}
            {...field}
            id={inputProps?.id ?? name}
            aria-invalid={fieldState.invalid}
            value={field.value ?? ""}
          />

          {fieldState.error ? (
            <FieldError errors={[fieldState.error]} />
          ) : (
            description && <FieldDescription>{description}</FieldDescription>
          )}
        </Field>
      )}
    />
  );
}
