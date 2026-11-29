import type { ReactNode } from "react";
import { cn } from "cn";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export type BaseToggleGroupOption<Value extends string> = {
  value: Value;
  label: ReactNode;
};

type BaseToggleGroupProps<Value extends string> = {
  value: Value;
  onValueChange: (value: Value) => void;
  options: BaseToggleGroupOption<Value>[];
  ariaLabel: string;
  isDisabled?: boolean;
  className?: string;
};

export function BaseToggleGroup<Value extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  isDisabled = false,
  className,
}: BaseToggleGroupProps<Value>) {
  return (
    <ToggleGroup
      aria-label={ariaLabel}
      value={[value]}
      onValueChange={(next) => {
        const [selected] = next;
        if (selected) onValueChange(selected as Value);
      }}
      disabled={isDisabled}
      className={cn(
        "h-9 gap-0.5 rounded-lg border border-border bg-muted p-0.75",
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="h-full rounded-md border border-transparent px-4 font-medium text-muted-foreground hover:bg-transparent [&:not([aria-pressed=true])]:hover:text-foreground aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:font-semibold aria-pressed:text-accent-foreground aria-pressed:shadow-[0_0_12px_0] aria-pressed:shadow-accent/60 aria-pressed:ring-3 aria-pressed:ring-accent/30"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
