import { useMemo, useState } from "react";
import { Link } from "@/lib/router";
import { CircleDot, ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { groupBy } from "../lib/groupBy";
import { taskStatusOptions } from "../lib/task-detail-actions";
import { formatDate, cn } from "../lib/utils";
import { StatusIcon } from "./StatusIcon";
import { PriorityIcon } from "./PriorityIcon";
import { Identity } from "./Identity";
import { EmptyState } from "./EmptyState";
import { PageSkeleton } from "./PageSkeleton";
import { KanbanBoard } from "./KanbanBoard";
import type { Issue } from "@paperclipai/shared";
import type { IssueViewState } from "./IssuesList";

/* ── Helpers ── */

const STATUS_ORDER = taskStatusOptions.map((o) => o.value);
const PRIORITY_ORDER = ["critical", "high", "medium", "low"];

function statusLabel(s: string): string {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function isOverdue(issue: Issue): boolean {
  if (!issue.dueAt) return false;
  return new Date(issue.dueAt) < new Date();
}

interface Agent {
  id: string;
  name: string;
}

export interface TasksTableProps {
  issues: Issue[];
  isLoading?: boolean;
  error?: Error | null;
  agents?: Agent[];
  liveIssueIds?: Set<string>;
  viewState: IssueViewState;
  onViewStateChange: (patch: Partial<IssueViewState>) => void;
  onUpdateIssue: (id: string, data: Record<string, unknown>) => void;
  issueLinkState?: unknown;
  detailBasePath?: string;
}

/* ── Column header ── */

function TableHeader() {
  return (
    <div
      className="sticky top-0 z-10 flex items-center gap-0 px-4 md:px-6"
      style={{
        height: "38px",
        background: "transparent",
        borderBottom:
          "1px solid color-mix(in oklab, var(--copper-border-idle) 34%, transparent)",
      }}
    >
      {/* Checkbox spacer — must match row checkbox width exactly */}
      <span className="shrink-0" style={{ width: "36px" }} aria-hidden="true" />
      {/* Title */}
      <span
        className="flex-1 min-w-0 text-[11px] font-semibold uppercase tracking-[0.10em]"
        style={{ color: "color-mix(in oklab, var(--copper-text) 52%, transparent)" }}
      >
        Title
      </span>
      {/* Status */}
      <span
        className="hidden sm:block shrink-0 text-[11px] font-semibold uppercase tracking-[0.10em]"
        style={{ width: "120px", color: "color-mix(in oklab, var(--copper-text) 52%, transparent)" }}
      >
        Status
      </span>
      {/* Priority */}
      <span
        className="hidden md:block shrink-0 text-[11px] font-semibold uppercase tracking-[0.10em]"
        style={{ width: "96px", color: "color-mix(in oklab, var(--copper-text) 52%, transparent)" }}
      >
        Priority
      </span>
      {/* Assignee */}
      <span
        className="hidden lg:block shrink-0 text-[11px] font-semibold uppercase tracking-[0.10em]"
        style={{ width: "110px", color: "color-mix(in oklab, var(--copper-text) 52%, transparent)" }}
      >
        Assignee
      </span>
      {/* Due */}
      <span
        className="hidden lg:block shrink-0 text-[11px] font-semibold uppercase tracking-[0.10em] pr-3"
        style={{ width: "96px", color: "color-mix(in oklab, var(--copper-text) 52%, transparent)" }}
      >
        Due
      </span>
    </div>
  );
}

/* ── Task row ── */

interface TaskRowProps {
  issue: Issue;
  agents?: Agent[];
  isLive?: boolean;
  onUpdateIssue: (id: string, data: Record<string, unknown>) => void;
  issueLinkState?: unknown;
  detailBasePath: string;
}

function TaskRow({
  issue,
  agents,
  isLive,
  onUpdateIssue,
  issueLinkState,
  detailBasePath,
}: TaskRowProps) {
  const isDone = issue.status === "done" || issue.status === "cancelled";
  const overdue = isOverdue(issue);
  const agentName =
    issue.assigneeAgentId && agents
      ? (agents.find((a) => a.id === issue.assigneeAgentId)?.name ?? null)
      : null;

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onUpdateIssue(issue.id, {
      status: isDone ? "todo" : "done",
    });
  };

  return (
    <Link
      to={`${detailBasePath}/${issue.identifier ?? issue.id}`}
      state={issueLinkState}
      className="group relative flex items-center gap-0 px-4 text-inherit no-underline transition-colors duration-100 md:px-6"
      style={{
        height: "44px",
        borderLeft: isLive
          ? "2px solid color-mix(in oklab, var(--copper-active) 72%, transparent)"
          : "2px solid transparent",
        borderBottom:
          "1px solid color-mix(in oklab, var(--copper-border-idle) 20%, transparent)",
      }}
      // hover bg handled via inline style pseudo workaround — use className only
    >
      {/* Hover overlay */}
      <span
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-100"
        style={{ background: "rgba(255, 255, 255, 0.025)" }}
        aria-hidden="true"
      />

      {/* Checkbox */}
      <span
        className="relative z-10 flex shrink-0 items-center justify-center cursor-pointer"
        style={{ width: "36px" }}
        onClick={handleCheckboxClick}
        role="checkbox"
        aria-checked={isDone}
        aria-label={`Mark "${issue.title}" as ${isDone ? "todo" : "done"}`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onUpdateIssue(issue.id, { status: isDone ? "todo" : "done" });
          }
        }}
      >
        <span
          className="inline-flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-sm border transition-all duration-150"
          style={
            isDone
              ? {
                  background:
                    "color-mix(in oklab, var(--copper-active) 90%, transparent)",
                  borderColor: "var(--copper-active)",
                }
              : {
                  background: "transparent",
                  borderColor:
                    "color-mix(in oklab, var(--copper-border-idle) 80%, transparent)",
                }
          }
        >
          {isDone && (
            <span
              className="block h-[7px] w-[7px] rounded-sm"
              style={{
                background: "var(--copper-champagne)",
              }}
            />
          )}
        </span>
      </span>

      {/* Title */}
      <span
        className={cn(
          "relative z-10 flex-1 min-w-0 truncate text-[14px] pr-3",
          isDone && "line-through opacity-55",
        )}
        style={{ color: "var(--copper-text)" }}
      >
        {issue.title}
      </span>

      {/* Status */}
      <span
        className="relative z-10 hidden sm:flex shrink-0 items-center gap-1.5"
        style={{ width: "120px" }}
        onClick={(e) => e.preventDefault()}
      >
        <StatusIcon
          status={issue.status}
          onChange={(s) => onUpdateIssue(issue.id, { status: s })}
          showLabel
        />
      </span>

      {/* Priority */}
      <span
        className="relative z-10 hidden md:flex shrink-0 items-center"
        style={{ width: "96px" }}
        onClick={(e) => e.preventDefault()}
      >
        <PriorityIcon
          priority={issue.priority}
          onChange={(p) => onUpdateIssue(issue.id, { priority: p })}
          showLabel
        />
      </span>

      {/* Assignee */}
      <span
        className="relative z-10 hidden lg:flex shrink-0 items-center"
        style={{ width: "110px" }}
        onClick={(e) => e.preventDefault()}
      >
        {agentName ? (
          <Identity name={agentName} size="sm" className="max-w-full" />
        ) : (
          <span
            className="text-[11px]"
            style={{
              color:
                "color-mix(in oklab, var(--copper-text) 30%, transparent)",
            }}
          >
            —
          </span>
        )}
      </span>

      {/* Due */}
      <span
        className="relative z-10 hidden lg:flex shrink-0 items-center text-[12px]"
        style={{
          width: "96px",
          color: overdue
            ? "color-mix(in oklab, #ef4444 85%, var(--copper-text))"
            : "color-mix(in oklab, var(--copper-text) 44%, transparent)",
        }}
      >
        {issue.dueAt ? formatDate(issue.dueAt) : "—"}
      </span>
    </Link>
  );
}

/* ── Group header ── */

interface GroupHeaderProps {
  groupKey: string;
  label: string;
  count: number;
  isOpen: boolean;
  onToggle: () => void;
}

function GroupHeader({
  label,
  count,
  isOpen,
  onToggle,
}: GroupHeaderProps) {
  return (
    <CollapsibleTrigger asChild>
      <button
        className="flex w-full items-center gap-2 px-4 py-2 transition-colors duration-100 hover:bg-[rgba(255,255,255,0.015)] md:px-6"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <ChevronRight
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
          style={{
            color:
              "color-mix(in oklab, var(--copper-text) 38%, transparent)",
            transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
          }}
        />
        <span
          className="text-[11px] font-semibold uppercase tracking-[0.10em]"
          style={{
            color:
              "color-mix(in oklab, var(--copper-smoked) 85%, var(--copper-text))",
          }}
        >
          {label}
        </span>
        <span
          className="ml-1 rounded-full px-1.5 py-0 text-[11px] font-medium"
          style={{
            background:
              "color-mix(in oklab, var(--copper-smoked) 16%, var(--today-shell-subpanel))",
            color:
              "color-mix(in oklab, var(--copper-smoked) 90%, var(--copper-text))",
            border:
              "1px solid color-mix(in oklab, var(--copper-smoked) 24%, transparent)",
          }}
        >
          {count}
        </span>
      </button>
    </CollapsibleTrigger>
  );
}

/* ── Main component ── */

export function TasksTable({
  issues,
  isLoading,
  error,
  agents,
  liveIssueIds,
  viewState,
  onViewStateChange,
  onUpdateIssue,
  issueLinkState,
  detailBasePath = "/tasks",
}: TasksTableProps) {
  const [localCollapsed, setLocalCollapsed] = useState<string[]>(
    viewState.collapsedGroups ?? [],
  );

  const effectiveGroupBy = viewState.groupBy ?? "none";

  const groupedContent = useMemo(() => {
    if (effectiveGroupBy === "none") {
      return [
        { key: "__all", label: null as string | null, items: issues },
      ];
    }
    if (effectiveGroupBy === "status") {
      const groups = groupBy(issues, (i) => i.status);
      return STATUS_ORDER.filter((s) => groups[s]?.length).map((s) => ({
        key: s,
        label: statusLabel(s),
        items: groups[s]!,
      }));
    }
    if (effectiveGroupBy === "priority") {
      const groups = groupBy(issues, (i) => i.priority);
      return PRIORITY_ORDER.filter((p) => groups[p]?.length).map((p) => ({
        key: p,
        label: statusLabel(p),
        items: groups[p]!,
      }));
    }
    // assignee
    const groups = groupBy(
      issues,
      (i) => i.assigneeAgentId ?? "__unassigned",
    );
    return Object.keys(groups).map((key) => ({
      key,
      label:
        key === "__unassigned"
          ? "Unassigned"
          : (agents?.find((a) => a.id === key)?.name ?? key.slice(0, 8)),
      items: groups[key]!,
    }));
  }, [issues, effectiveGroupBy, agents]);

  const toggleGroup = (key: string) => {
    const next = localCollapsed.includes(key)
      ? localCollapsed.filter((k) => k !== key)
      : [...localCollapsed, key];
    setLocalCollapsed(next);
    onViewStateChange({ collapsedGroups: next });
  };

  if (isLoading) {
    return (
      <div className="flex-1 px-4 py-4 md:px-6">
        <PageSkeleton variant="issues-list" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="px-4 py-8 text-center text-sm md:px-6"
        style={{
          color: "color-mix(in oklab, #ef4444 80%, var(--copper-text))",
        }}
      >
        {error.message}
      </div>
    );
  }

  if (viewState.viewMode === "board") {
    return (
      <div className="flex-1 p-4 md:px-6">
        <KanbanBoard
          issues={issues}
          agents={agents}
          liveIssueIds={liveIssueIds}
          onUpdateIssue={onUpdateIssue}
          detailBasePath={detailBasePath}
        />
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="flex-1">
        <EmptyState icon={CircleDot} message="No tasks" />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <TableHeader />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {groupedContent.map((group) => {
          const isGrouped = group.label !== null;
          const isOpen = !localCollapsed.includes(group.key);

          return (
            <Collapsible
              key={group.key}
              open={isOpen}
              onOpenChange={() => isGrouped && toggleGroup(group.key)}
            >
              {isGrouped && (
                <GroupHeader
                  groupKey={group.key}
                  label={group.label!}
                  count={group.items.length}
                  isOpen={isOpen}
                  onToggle={() => toggleGroup(group.key)}
                />
              )}
              <CollapsibleContent>
                {group.items.map((issue) => (
                  <TaskRow
                    key={issue.id}
                    issue={issue}
                    agents={agents}
                    isLive={liveIssueIds?.has(issue.id)}
                    onUpdateIssue={onUpdateIssue}
                    issueLinkState={issueLinkState}
                    detailBasePath={detailBasePath}
                  />
                ))}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
    </div>
  );
}
