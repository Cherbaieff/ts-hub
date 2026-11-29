import { cn } from "cn";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";

type BaseProgressBarProps = {
  value: number | null;
  label?: string;
  showValue?: boolean;
  className?: string;
};

export function BaseProgressBar({
  value,
  label,
  showValue = false,
  className,
}: BaseProgressBarProps) {
  return (
    <Progress value={value} className={cn(className)}>
      {(label || showValue) && (
        <div className="flex w-full items-center justify-between">
          {label && <ProgressLabel>{label}</ProgressLabel>}
          {showValue && <ProgressValue />}
        </div>
      )}
    </Progress>
  );
}
