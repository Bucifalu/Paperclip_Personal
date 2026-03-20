import { ChevronsUpDown, Plus, Settings } from "lucide-react";
import { Link } from "@/lib/router";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { workspaceAppPaths } from "../lib/workspace-ux";

function statusDotColor(status?: string): string {
  switch (status) {
    case "active":
      return "bg-green-400";
    case "paused":
      return "bg-yellow-400";
    case "archived":
      return "bg-neutral-400";
    default:
      return "bg-green-400";
  }
}

export function CompanySwitcher() {
  const { workspaces, selectedWorkspace, setSelectedWorkspaceId } = useWorkspace();
  const sidebarWorkspaces = workspaces.filter((workspace) => workspace.status !== "archived");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="w-full justify-between px-2 py-1.5 h-auto text-left"
        >
          <div className="flex items-center gap-2 min-w-0">
            {selectedWorkspace && (
              <span className={`h-2 w-2 rounded-full shrink-0 ${statusDotColor(selectedWorkspace.status)}`} />
            )}
            <span className="text-sm font-medium truncate">
              {selectedWorkspace?.name ?? "Select workspace"}
            </span>
          </div>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[220px]">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {sidebarWorkspaces.map((workspace) => (
          <DropdownMenuItem
            key={workspace.id}
            onClick={() => setSelectedWorkspaceId(workspace.id)}
            className={workspace.id === selectedWorkspace?.id ? "bg-accent" : ""}
          >
            <span className={`h-2 w-2 rounded-full shrink-0 mr-2 ${statusDotColor(workspace.status)}`} />
            <span className="truncate">{workspace.name}</span>
          </DropdownMenuItem>
        ))}
        {sidebarWorkspaces.length === 0 && (
          <DropdownMenuItem disabled>No workspaces</DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={workspaceAppPaths.settings} className="no-underline text-inherit">
            <Settings className="h-4 w-4 mr-2" />
            Workspace Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={workspaceAppPaths.workspaces} className="no-underline text-inherit">
            <Plus className="h-4 w-4 mr-2" />
            Manage Workspaces
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
