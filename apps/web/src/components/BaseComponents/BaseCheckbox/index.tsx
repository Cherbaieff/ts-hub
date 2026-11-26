import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type BaseCheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  className?: string;
};

export function BaseCheckbox({
  checked,
  onCheckedChange,
  label,
  id,
  className,
}: BaseCheckboxProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      {label && (
        <Label htmlFor={id} className="font-normal">
          {label}
        </Label>
      )}
    </div>
  );
}
