import { cn } from "cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type BaseSelectOption = {
  value: string;
  label: string;
};

type BaseSelectProps = {
  value: string | null;
  onValueChange: (value: string | null) => void;
  options: BaseSelectOption[];
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  id?: string;
  onBlur?: () => void;
  isInvalid?: boolean;
};

export function BaseSelect({
  value,
  onValueChange,
  options,
  placeholder,
  emptyMessage = "No data available",
  className,
  id,
  onBlur,
  isInvalid = false,
}: BaseSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        id={id}
        onBlur={onBlur}
        aria-invalid={isInvalid}
        className={cn("w-full", className)}
      >
        <SelectValue placeholder={placeholder}>
          {(selected: string | null) =>
            selected == null
              ? placeholder
              : (options.find((option) => option.value === selected)?.label ??
                selected)
          }
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.length === 0 ? (
          <div className="px-2.5 py-4 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  );
}
