import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type BaseCheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  className?: string;
  isDisabled?: boolean;
};

export function BaseCheckbox({
  checked,
  onCheckedChange,
  label,
  id,
  className,
  isDisabled = false,
}: BaseCheckboxProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={isDisabled}
      />
      {label && (
        <Label
          htmlFor={id}
          className={cn("font-normal", isDisabled && "opacity-50")}
        >
          {label}
        </Label>
      )}
    </div>
  );
}
