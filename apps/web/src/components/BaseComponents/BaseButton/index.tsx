import * as React from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type BaseButtonProps = {
  isLoading?: boolean;
  label: React.ReactNode;
  variant?: React.ComponentProps<typeof Button>["variant"];
  icon?: React.ReactNode;
  size?: React.ComponentProps<typeof Button>["size"];
  disabled?: React.ComponentProps<typeof Button>["disabled"];
} & Omit<React.ComponentProps<typeof Button>, "children">;

export function BaseButton({
  variant = "default",
  size = "lg",
  isLoading = false,
  disabled = false,
  icon,
  label,
  className,
  onClick,
  ...props
}: BaseButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={isLoading || disabled}
      className={className}
      {...props}
    >
      {isLoading ? <Spinner /> : icon}
      {label}
    </Button>
  );
}
