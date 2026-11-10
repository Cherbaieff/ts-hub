import { FieldGroup } from "@/components/ui/field";
import type { ComponentProps } from "react";

type BaseFormProps = ComponentProps<"form">;

export function BaseForm({ children, className, ...props }: BaseFormProps) {
  return (
    <form className={className} {...props}>
      <FieldGroup>{children}</FieldGroup>
    </form>
  );
}
