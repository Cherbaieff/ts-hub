import type { ReactElement, ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";

type BaseDropdownMenuProps = {
  trigger: ReactElement;
  children: ReactNode;
  contentClassName?: string;
};

export function BaseDropdownMenu({
  trigger,
  children,
  contentClassName,
}: BaseDropdownMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className={contentClassName}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
