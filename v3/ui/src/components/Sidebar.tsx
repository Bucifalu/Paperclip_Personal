import {
  Activity,
  Bot,
  CheckSquare,
  FolderKanban,
  Goal,
  Home,
  Inbox,
  MessageSquare,
  Search,
  Settings,
} from "lucide-react";
import { SidebarNavItem } from "./SidebarNavItem";
import { useCompany } from "../context/CompanyContext";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const { selectedCompanyId, selectedCompany } = useCompany();

  function openSearch() {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
  }

  return (
    <aside className="w-60 h-full min-h-0 border-r border-border bg-background flex flex-col">
      {/* Top bar: Company name (bold) + Search — aligned with top sections (no visible border) */}
      <div className="flex items-center gap-1 px-3 h-12 shrink-0">
        {selectedCompany?.brandColor && (
          <div
            className="w-4 h-4 rounded-sm shrink-0 ml-1"
            style={{ backgroundColor: selectedCompany.brandColor }}
          />
        )}
        <span className="flex-1 text-sm font-bold text-foreground truncate pl-1">
          {selectedCompany?.name ?? "Select workspace"}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground shrink-0"
          onClick={openSearch}
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      <nav className="flex-1 min-h-0 overflow-y-auto scrollbar-auto-hide px-3 py-4">
        <div className="space-y-5">
          <div>
            <div className="px-2 pb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Workspace
            </div>
            <div className="flex flex-col gap-0.5">
              <SidebarNavItem to="/home" label="Home" icon={Home} />
              <SidebarNavItem to="/projects" label="Projects" icon={FolderKanban} />
              <SidebarNavItem to="/chat" label="Chat" icon={MessageSquare} />
            </div>
          </div>

          <div>
            <div className="px-2 pb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Operate
            </div>
            <div className="flex flex-col gap-0.5">
              <SidebarNavItem to="/agents/all" label="Agents" icon={Bot} />
              <SidebarNavItem to="/inbox/recent" label="Inbox" icon={Inbox} />
              <SidebarNavItem to="/issues" label="Issues" icon={CheckSquare} />
              <SidebarNavItem to="/goals" label="Goals" icon={Goal} />
              <SidebarNavItem to="/activity" label="Activity" icon={Activity} />
            </div>
          </div>

          <div>
            <div className="px-2 pb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Configure
            </div>
            <div className="flex flex-col gap-0.5">
              <SidebarNavItem to="/company/settings" label="Workspace Settings" icon={Settings} />
            </div>
          </div>
        </div>
        {!selectedCompanyId ? (
          <p className="px-2 pt-3 text-xs text-muted-foreground">
            Select a workspace to load live data.
          </p>
        ) : null}
      </nav>
    </aside>
  );
}
