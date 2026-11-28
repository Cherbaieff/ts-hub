import type { ReactElement, ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";

type BaseDropdownMenuProps = {
  trigger: ReactElement;
  children: ReactNode;
};

export function BaseDropdownMenu({ trigger, children }: BaseDropdownMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent>{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}
