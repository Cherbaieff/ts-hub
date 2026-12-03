import { ChevronsUpDown } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function UserFooter() {
  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        className="flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-sidebar-accent"
      >
        <Avatar>
          <AvatarFallback className="bg-primary text-primary-foreground">
            OC
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">Oleg Cherbaieff</span>
          <Badge variant="outline" className="w-fit">
            Dev
          </Badge>
        </div>
        <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
      </button>
      <span className="px-2 text-xs text-muted-foreground">v0.4.2</span>
    </div>
  );
}
