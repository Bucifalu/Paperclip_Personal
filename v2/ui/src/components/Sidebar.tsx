import {
  CircleDot,
  DollarSign,
  History,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Network,
  Repeat,
  Search,
  Settings,
  SunMedium,
  Target,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SidebarSection } from "./SidebarSection";
import { SidebarNavItem } from "./SidebarNavItem";
import { SidebarProjects } from "./SidebarProjects";
import { SidebarAgents } from "./SidebarAgents";
import { SidebarWorkspaceSwitcher } from "./SidebarWorkspaceSwitcher";
import { useWorkspace } from "../context/WorkspaceContext";
import { heartbeatsApi } from "../api/heartbeats";
import { queryKeys } from "../lib/queryKeys";
import { useInboxBadge } from "../hooks/useInboxBadge";
import { Button } from "@/components/ui/button";
import { workspaceAppPaths } from "../lib/workspace-ux";
import { buildCommandSearchEventInit } from "@/lib/command-shortcut";
import { cn } from "@/lib/utils";

export function Sidebar({ variant = "default" }: { variant?: "default" | "stitch" }) {
  const { selectedWorkspaceId, selectedWorkspace } = useWorkspace();
  const inboxBadge = useInboxBadge(selectedWorkspaceId);
  const { data: liveRuns } = useQuery({
    queryKey: queryKeys.liveRuns(selectedWorkspaceId!),
    queryFn: () => heartbeatsApi.liveRunsForCompany(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
    refetchInterval: 10_000,
  });
  const liveRunCount = liveRuns?.length ?? 0;

  function openSearch() {
    document.dispatchEvent(new KeyboardEvent("keydown", buildCommandSearchEventInit(window.navigator.platform)));
  }

  return (
    <aside
      className={cn(
        "flex h-full min-h-0 flex-col",
        variant === "stitch" ? "w-[16.5rem] min-w-[16.5rem]" : "w-60",
      )}
      style={{
        borderRight: "1px solid color-mix(in oklab, var(--copper-border-idle) 72%, transparent)",
        background:
          "linear-gradient(180deg, color-mix(in oklab, #12100f 97%, transparent), color-mix(in oklab, #0d0c0b 98%, transparent))",
        backdropFilter: "blur(14px) saturate(120%)",
        WebkitBackdropFilter: "blur(14px) saturate(120%)",
      }}
    >
      <div className="px-4 pb-2 pt-5">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[1.05rem] font-semibold text-white">
              Paperclip
            </p>
            <p
              className="truncate text-[11px]"
              style={{ color: "color-mix(in oklab, var(--copper-text) 42%, transparent)" }}
            >
              {selectedWorkspace?.name ?? "Workspace"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 rounded-md text-muted-foreground"
            onClick={openSearch}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <nav
        className={cn(
          "scrollbar-auto-hide flex min-h-0 flex-1 flex-col",
          "gap-4 overflow-y-auto px-3 py-2",
        )}
      >
        <div className="flex flex-col gap-0.5">
          <SidebarNavItem to="/today" label="Today" icon={SunMedium} variant={variant} />
          <SidebarNavItem
            to="/dashboard"
            label="Dashboard"
            icon={LayoutDashboard}
            liveCount={liveRunCount}
            variant={variant}
          />
          <SidebarNavItem
            to="/inbox"
            label="Inbox"
            icon={Inbox}
            badge={inboxBadge.inbox}
            badgeTone={inboxBadge.failedRuns > 0 ? "danger" : "default"}
            alert={inboxBadge.failedRuns > 0}
            variant={variant}
          />
          <SidebarNavItem to="/chats" label="Chats" icon={MessageSquare} variant={variant} />
        </div>

        <SidebarProjects />

        <SidebarSection label="Work">
          <SidebarNavItem to="/tasks" label="Tasks" icon={CircleDot} variant={variant} />
          <SidebarNavItem to="/areas" label="Areas" icon={Target} variant={variant} />
          <SidebarNavItem to="/routines" label="Routines" icon={Repeat} variant={variant} />
        </SidebarSection>

        <SidebarAgents />

        <SidebarSection label="Workspace">
          <SidebarNavItem
            to={workspaceAppPaths.agentHierarchy}
            label="Agent Hierarchy"
            icon={Network}
            variant={variant}
          />
          <SidebarNavItem to="/costs" label="Costs" icon={DollarSign} variant={variant} />
          <SidebarNavItem to="/activity" label="Activity" icon={History} variant={variant} />
          <SidebarNavItem to={workspaceAppPaths.settings} label="Settings" icon={Settings} variant={variant} />
        </SidebarSection>
      </nav>

      <div
        className="border-t px-3 py-3"
        style={{
          borderColor: "color-mix(in oklab, var(--copper-border-idle) 40%, transparent)",
          background: "linear-gradient(180deg, transparent, color-mix(in oklab, black 10%, transparent))",
        }}
      >
        <SidebarWorkspaceSwitcher direction="up" integrated />
      </div>
    </aside>
  );
}
