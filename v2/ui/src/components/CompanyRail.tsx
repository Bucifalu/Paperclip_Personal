import { useCallback, useEffect, useMemo, useState } from "react";
import { Paperclip, Plus } from "lucide-react";
import { useQueries } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useWorkspace } from "../context/WorkspaceContext";
import { useDialog } from "../context/DialogContext";
import { cn } from "../lib/utils";
import { queryKeys } from "../lib/queryKeys";
import { sidebarBadgesApi } from "../api/sidebarBadges";
import { heartbeatsApi } from "../api/heartbeats";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Workspace } from "@paperclipai/shared";
import { CompanyPatternIcon } from "./CompanyPatternIcon";
import { resolveWorkspaceChromeState } from "@/lib/workspace-chrome-states";

const PRIMARY_ORDER_STORAGE_KEY = "paperclip.workspaceOrder";
const LEGACY_ORDER_STORAGE_KEY = "paperclip.companyOrder";

function getStoredOrder(): string[] {
  try {
    const raw = localStorage.getItem(PRIMARY_ORDER_STORAGE_KEY) ?? localStorage.getItem(LEGACY_ORDER_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

function saveOrder(ids: string[]) {
  const payload = JSON.stringify(ids);
  localStorage.setItem(PRIMARY_ORDER_STORAGE_KEY, payload);
  localStorage.setItem(LEGACY_ORDER_STORAGE_KEY, payload);
}

/** Sort workspaces by stored order, appending any new ones at the end. */
function sortByStoredOrder(workspaces: Workspace[]): Workspace[] {
  const order = getStoredOrder();
  if (order.length === 0) return workspaces;

  const byId = new Map(workspaces.map((workspace) => [workspace.id, workspace]));
  const sorted: Workspace[] = [];

  for (const id of order) {
    const c = byId.get(id);
    if (c) {
      sorted.push(c);
      byId.delete(id);
    }
  }
  // Append any workspaces not in stored order
  for (const workspace of byId.values()) {
    sorted.push(workspace);
  }
  return sorted;
}

function SortableCompanyItem({
  workspace,
  isSelected,
  hasLiveAgents,
  hasUnreadInbox,
  onSelect,
}: {
  workspace: Workspace;
  isSelected: boolean;
  hasLiveAgents: boolean;
  hasUnreadInbox: boolean;
  onSelect: () => void;
}) {
  const chrome = resolveWorkspaceChromeState("rail", isSelected ? "selected" : hasLiveAgents ? "live" : "idle");
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: workspace.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="overflow-visible">
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <a
            href={`/${workspace.issuePrefix}/dashboard`}
            onClick={(e) => {
              e.preventDefault();
              onSelect();
            }}
            className="relative flex items-center justify-center group overflow-visible"
          >
            {/* Selection indicator pill */}
            <div
              className={cn(
                "absolute left-[-14px] w-1 rounded-r-full transition-[height] duration-150",
                isSelected
                  ? "h-5"
                  : "h-0 group-hover:h-2"
              )}
              style={{ background: "var(--copper-active)" }}
            />
            <div
              className={cn(
                "relative overflow-visible rounded-[18px] border p-0.5 transition-transform duration-150",
                isDragging && "scale-105",
              )}
              style={{
                borderColor: chrome.edgeColor,
                background: chrome.background,
                boxShadow: chrome.innerRim ? "inset 0 0 0 1px var(--copper-border-focus)" : undefined,
              }}
            >
              <CompanyPatternIcon
                companyName={workspace.name}
                brandColor={workspace.brandColor}
                className={cn(
                  isSelected
                    ? "rounded-[14px]"
                    : "rounded-[22px] group-hover:rounded-[14px]",
                  isDragging && "shadow-lg",
                )}
              />
              {hasLiveAgents && (
                <span className="pointer-events-none absolute -right-0.5 -top-0.5 z-10">
                  <span className="relative flex h-2.5 w-2.5">
                    <span
                      className="absolute inline-flex h-full w-full animate-pulse rounded-full opacity-80"
                      style={{ background: "var(--copper-active)" }}
                    />
                    <span
                      className="relative inline-flex h-2.5 w-2.5 rounded-full ring-2"
                      style={{
                        background: "var(--copper-active)",
                        ["--tw-ring-color" as string]: "var(--background)",
                      }}
                    />
                  </span>
                </span>
              )}
              {hasUnreadInbox && (
                <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 z-10 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-background" />
              )}
            </div>
          </a>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8}>
          <p>{workspace.name}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

export function CompanyRail() {
  const { workspaces, selectedWorkspaceId, setSelectedWorkspaceId } = useWorkspace();
  const { openOnboarding } = useDialog();
  const sidebarWorkspaces = useMemo(
    () => workspaces.filter((workspace) => workspace.status !== "archived"),
    [workspaces],
  );
  const workspaceIds = useMemo(() => sidebarWorkspaces.map((workspace) => workspace.id), [sidebarWorkspaces]);

  const liveRunsQueries = useQueries({
    queries: workspaceIds.map((workspaceId) => ({
      queryKey: queryKeys.liveRuns(workspaceId),
      queryFn: () => heartbeatsApi.liveRunsForCompany(workspaceId),
      refetchInterval: 10_000,
    })),
  });
  const sidebarBadgeQueries = useQueries({
    queries: workspaceIds.map((workspaceId) => ({
      queryKey: queryKeys.sidebarBadges(workspaceId),
      queryFn: () => sidebarBadgesApi.get(workspaceId),
      refetchInterval: 15_000,
    })),
  });
  const hasLiveAgentsByWorkspaceId = useMemo(() => {
    const result = new Map<string, boolean>();
    workspaceIds.forEach((workspaceId, index) => {
      result.set(workspaceId, (liveRunsQueries[index]?.data?.length ?? 0) > 0);
    });
    return result;
  }, [workspaceIds, liveRunsQueries]);
  const hasUnreadInboxByWorkspaceId = useMemo(() => {
    const result = new Map<string, boolean>();
    workspaceIds.forEach((workspaceId, index) => {
      result.set(workspaceId, (sidebarBadgeQueries[index]?.data?.inbox ?? 0) > 0);
    });
    return result;
  }, [workspaceIds, sidebarBadgeQueries]);

  // Maintain sorted order in local state, synced from workspaces + localStorage
  const [orderedIds, setOrderedIds] = useState<string[]>(() =>
    sortByStoredOrder(sidebarWorkspaces).map((workspace) => workspace.id)
  );

  // Re-sync orderedIds from localStorage whenever workspaces change.
  // Handles initial data load (workspaces start as [] before query resolves)
  // and subsequent refetches triggered by live updates.
  useEffect(() => {
    if (sidebarWorkspaces.length === 0) {
      setOrderedIds([]);
      return;
    }
    setOrderedIds(sortByStoredOrder(sidebarWorkspaces).map((workspace) => workspace.id));
  }, [sidebarWorkspaces]);

  // Sync order across tabs via the native storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== PRIMARY_ORDER_STORAGE_KEY && e.key !== LEGACY_ORDER_STORAGE_KEY) return;
      try {
        const ids: string[] = e.newValue ? JSON.parse(e.newValue) : [];
        setOrderedIds(ids);
      } catch { /* ignore malformed data */ }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Re-derive when workspaces change (new workspace added/removed)
  const orderedWorkspaces = useMemo(() => {
    const byId = new Map(sidebarWorkspaces.map((workspace) => [workspace.id, workspace]));
    const result: Workspace[] = [];
    for (const id of orderedIds) {
      const workspace = byId.get(id);
      if (workspace) {
        result.push(workspace);
        byId.delete(id);
      }
    }
    // Append any new workspaces not yet in our order
    for (const workspace of byId.values()) {
      result.push(workspace);
    }
    return result;
  }, [sidebarWorkspaces, orderedIds]);

  // Require 8px of movement before starting a drag to avoid interfering with clicks
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const ids = orderedWorkspaces.map((workspace) => workspace.id);
      const oldIndex = ids.indexOf(active.id as string);
      const newIndex = ids.indexOf(over.id as string);
      if (oldIndex === -1 || newIndex === -1) return;

      const newIds = arrayMove(ids, oldIndex, newIndex);
      setOrderedIds(newIds);
      saveOrder(newIds);
    },
    [orderedWorkspaces]
  );

  return (
    <div
      className="flex h-full w-[72px] shrink-0 flex-col items-center"
      style={{
        borderRight: "1px solid var(--copper-border-idle)",
        background: "color-mix(in oklab, var(--copper-bg) 82%, var(--background))",
      }}
    >
      {/* Paperclip icon - aligned with top sections (implied line, no visible border) */}
      <div className="flex items-center justify-center h-12 w-full shrink-0">
        <Paperclip className="h-5 w-5 text-foreground" />
      </div>

      {/* Workspace list */}
      <div className="flex-1 flex flex-col items-center gap-2 py-3 w-full overflow-y-auto overflow-x-hidden scrollbar-none">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={orderedWorkspaces.map((workspace) => workspace.id)}
            strategy={verticalListSortingStrategy}
          >
            {orderedWorkspaces.map((workspace) => (
              <SortableCompanyItem
                key={workspace.id}
                workspace={workspace}
                isSelected={workspace.id === selectedWorkspaceId}
                hasLiveAgents={hasLiveAgentsByWorkspaceId.get(workspace.id) ?? false}
                hasUnreadInbox={hasUnreadInboxByWorkspaceId.get(workspace.id) ?? false}
                onSelect={() => setSelectedWorkspaceId(workspace.id)}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Separator before add button */}
      <div className="mx-auto h-px w-8 shrink-0" style={{ background: "var(--copper-border-idle)" }} />

      {/* Add workspace button */}
      <div className="flex items-center justify-center py-2 shrink-0">
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <button
              onClick={() => openOnboarding()}
              className="flex h-11 w-11 items-center justify-center rounded-[22px] border-2 border-dashed transition-[border-color,color,border-radius] duration-150 hover:rounded-[14px]"
              style={{
                borderColor: "var(--copper-border-idle)",
                color: "color-mix(in oklab, var(--copper-text) 68%, transparent)",
              }}
              aria-label="Add workspace"
            >
              <Plus className="h-5 w-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={8}>
            <p>Add workspace</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
