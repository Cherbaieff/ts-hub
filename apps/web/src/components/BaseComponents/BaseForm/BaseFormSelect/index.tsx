import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  BaseSelect,
  type BaseSelectOption,
} from "@/components/BaseComponents/BaseSelect";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

export type BaseFormSelectOption = BaseSelectOption;

type BaseFormSelectProps<T extends FieldValues> = {
  className?: string;
  name: Path<T>;
  label?: string;
  description?: React.ReactNode;
  placeholder?: string;
  emptyMessage?: string;
  control: Control<T>;
  options: BaseFormSelectOption[];
};

export function BaseFormSelect<T extends FieldValues>({
  name,
  control,
  className,
  label,
  description,
  placeholder,
  emptyMessage,
  options,
}: BaseFormSelectProps<T>) {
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

            <BaseSelect
              id={name}
              value={field.value || null}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={showError}
              placeholder={placeholder}
              emptyMessage={emptyMessage}
              options={options}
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
