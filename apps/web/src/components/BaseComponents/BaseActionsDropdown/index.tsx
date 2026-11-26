import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { BaseButton } from "../BaseButton";
import { Ellipsis } from "lucide-react";
import { Fragment, type ReactElement, type ReactNode } from "react";

export type BaseActionsDropdownAction = {
  dropdownText: string;
  dropdownHandler: () => void;
  variant?: "default" | "destructive";
  includeSeparator?: boolean;
  icon?: ReactNode;
  isDisabled?: boolean;
};

type BaseActionsDropdownProps = {
  actions: BaseActionsDropdownAction[];
  trigger?: ReactElement;
  className?: string;
};

export function BaseActionsDropdown({
  actions,
  trigger,
  className,
}: BaseActionsDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          trigger ?? (
            <BaseButton
              label=""
              variant="ghost"
              icon={<Ellipsis />}
              className={className}
            />
          )
        }
      />
      <DropdownMenuContent>
        {actions.map((action, index) => (
          <Fragment key={action.dropdownText}>
            <DropdownMenuItem
              variant={action.variant}
              disabled={action.isDisabled}
              onClick={action.dropdownHandler}
            >
              {action.icon}
              {action.dropdownText}
            </DropdownMenuItem>
            {action.includeSeparator && index < actions.length - 1 && (
              <DropdownMenuSeparator />
            )}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
