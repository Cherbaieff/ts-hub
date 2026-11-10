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
import { cn } from "cn";

type BaseFormInputProps<T extends FieldValues> = {
  className?: string;
  name: Path<T>;
  label?: string;
  description?: React.ReactNode;
  control: Control<T>;
  showSuccess?: boolean;
  inputProps?: React.ComponentProps<typeof Input>;
};

export function BaseFormInput<T extends FieldValues>({
  name,
  control,
  className,
  inputProps,
  label,
  description,
  showSuccess = false,
}: BaseFormInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState, formState }) => {
        const engaged = fieldState.isDirty || formState.isSubmitted;
        const showError = !!fieldState.error && engaged;
        const isValid =
          showSuccess && engaged && fieldState.isTouched && !fieldState.invalid;

        return (
          <Field
            className={cn(
              "data-[valid=true]:text-green-600 dark:data-[valid=true]:text-green-500",
              className,
            )}
            data-invalid={showError}
            data-valid={isValid}
          >
            {label && (
              <FieldLabel htmlFor={inputProps?.id ?? name}>{label}</FieldLabel>
            )}

            <Input
              {...inputProps}
              {...field}
              id={inputProps?.id ?? name}
              aria-invalid={showError}
              value={field.value ?? ""}
              className={cn(
                isValid &&
                  "border-green-500 ring-3 ring-green-500/20 focus-visible:border-green-500 focus-visible:ring-green-500/20 dark:border-green-500/60 dark:ring-green-500/30",
                inputProps?.className,
              )}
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
