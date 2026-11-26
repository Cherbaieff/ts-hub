import { BaseCheckbox } from "@/components/BaseComponents/BaseCheckbox";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

type BaseFormCheckboxProps<T extends FieldValues> = {
  className?: string;
  name: Path<T>;
  label: string;
  control: Control<T>;
};

export function BaseFormCheckbox<T extends FieldValues>({
  name,
  control,
  className,
  label,
}: BaseFormCheckboxProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <BaseCheckbox
          id={name}
          className={className}
          checked={Boolean(field.value)}
          onCheckedChange={field.onChange}
          label={label}
        />
      )}
    />
  );
}
