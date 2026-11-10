import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

type BaseFormSection = {
  title?: string;
  description?: string;
  children: React.ReactNode;
};

export function BaseFormSection({
  title,
  description,
  children,
}: BaseFormSection) {
  return (
    <FieldSet>
      {title && <FieldLegend>{title}</FieldLegend>}

      {description && <FieldDescription>{description}</FieldDescription>}

      <FieldGroup>{children}</FieldGroup>
    </FieldSet>
  );
}
