import { Search, List, Columns3, ArrowUpDown, Layers, User } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "../lib/utils";
import type { IssueViewState } from "./IssuesList";

interface Agent {
  id: string;
  name: string;
}

export interface TasksTopBarProps {
  viewState: IssueViewState;
  onViewStateChange: (patch: Partial<IssueViewState>) => void;
  search: string;
  onSearchChange: (s: string) => void;
  agents?: Agent[];
}

type QuickFilter = {
  label: string;
  statuses: string[];
};

const QUICK_FILTERS: QuickFilter[] = [
  { label: "All", statuses: [] },
  { label: "Active", statuses: ["todo", "in_progress", "in_review", "blocked"] },
  { label: "Done", statuses: ["done", "cancelled"] },
  { label: "Blocked", statuses: ["blocked"] },
];

function arraysEqualUnordered(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((v, i) => v === sb[i]);
}

export function TasksTopBar({
  viewState,
  onViewStateChange,
  search,
  onSearchChange,
  agents,
}: TasksTopBarProps) {
  const activeQuickFilter =
    QUICK_FILTERS.find((f) =>
      arraysEqualUnordered(viewState.statuses, f.statuses),
    )?.label ?? null;

  const activeAssigneeCount = viewState.assignees.length;
  const controlClassName =
    "h-8 rounded-full border px-3 text-[12px] font-medium transition-colors";
  const neutralControlStyle = {
    background: "transparent",
    borderColor:
      "color-mix(in oklab, var(--copper-border-idle) 58%, transparent)",
    color:
      "color-mix(in oklab, var(--copper-text) 62%, transparent)",
  } as const;

  return (
    <div
      className="flex shrink-0 flex-wrap items-center gap-2 px-4 py-3 md:px-6"
      style={{
        borderBottom:
          "1px solid color-mix(in oklab, var(--copper-border-idle) 44%, transparent)",
      }}
    >
      <div className="flex items-center gap-1.5">
        {QUICK_FILTERS.map((f) => {
          const isActive = activeQuickFilter === f.label;
          return (
            <button
              key={f.label}
              onClick={() =>
                onViewStateChange({ statuses: isActive ? [] : [...f.statuses] })
              }
              className={cn(
                "h-8 rounded-full border px-3 text-[12px] font-medium transition-colors",
                isActive
                  ? "text-[var(--copper-champagne)]"
                  : "text-[color:color-mix(in_oklab,var(--copper-text)_48%,transparent)] hover:text-[var(--copper-text)]",
              )}
              style={
                isActive
                  ? {
                      background:
                        "color-mix(in oklab, var(--copper-active) 14%, transparent)",
                      borderColor:
                        "color-mix(in oklab, var(--copper-active) 42%, transparent)",
                    }
                  : {
                      background: "transparent",
                      borderColor:
                        "color-mix(in oklab, var(--copper-border-idle) 54%, transparent)",
                    }
              }
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="relative min-w-[14rem] flex-1 md:max-w-md">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
          style={{
            color:
              "color-mix(in oklab, var(--copper-text) 38%, transparent)",
          }}
        />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks..."
          className="h-8 rounded-full pl-8 text-[13px]"
          style={{
            background:
              "color-mix(in oklab, #201b18 72%, transparent)",
            borderColor:
              "color-mix(in oklab, var(--copper-border-idle) 54%, transparent)",
            color: "var(--copper-text)",
          }}
          aria-label="Search tasks"
        />
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(controlClassName, "inline-flex items-center gap-1.5")}
            style={neutralControlStyle}
          >
            <User className="h-3.5 w-3.5 shrink-0" />
            <span>
              {activeAssigneeCount > 0
                ? `Assignee (${activeAssigneeCount})`
                : "Assignee"}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-56 p-2"
          style={{
            background: "var(--today-shell-surface)",
            borderColor: "var(--today-shell-border)",
            color: "var(--copper-text)",
          }}
        >
          <div className="space-y-1">
            {agents?.length ? (
              agents.map((agent) => {
                const checked = viewState.assignees.includes(agent.id);
                return (
                  <label
                    key={agent.id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] hover:bg-[rgba(255,255,255,0.04)]"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => {
                        onViewStateChange({
                          assignees: checked
                            ? viewState.assignees.filter((id) => id !== agent.id)
                            : [...viewState.assignees, agent.id],
                        });
                      }}
                    />
                    <span className="truncate">{agent.name}</span>
                  </label>
                );
              })
            ) : (
              <p
                className="px-2 py-1.5 text-[12px]"
                style={{
                  color:
                    "color-mix(in oklab, var(--copper-text) 45%, transparent)",
                }}
              >
                No agents available.
              </p>
            )}
            {activeAssigneeCount > 0 ? (
              <button
                type="button"
                className="w-full rounded-lg px-2 py-1.5 text-left text-[12px] hover:bg-[rgba(255,255,255,0.04)]"
                onClick={() => onViewStateChange({ assignees: [] })}
              >
                Clear assignees
              </button>
            ) : null}
          </div>
        </PopoverContent>
      </Popover>

      <Select
        value={`${viewState.sortField}:${viewState.sortDir}`}
        onValueChange={(v) => {
          const [field, dir] = v.split(":") as [
            IssueViewState["sortField"],
            IssueViewState["sortDir"],
          ];
          onViewStateChange({ sortField: field, sortDir: dir });
        }}
      >
        <SelectTrigger
          className={cn(controlClassName, "w-auto gap-1.5 pr-2.5")}
          style={neutralControlStyle}
        >
          <ArrowUpDown className="h-3 w-3 shrink-0" />
          <SelectValue placeholder="Updated" />
        </SelectTrigger>
        <SelectContent
          style={{
            background: "var(--today-shell-subpanel)",
            borderColor: "var(--today-shell-border)",
            color: "var(--copper-text)",
          }}
        >
          {(
            [
              ["priority:desc", "Priority \u2193"],
              ["priority:asc", "Priority \u2191"],
              ["status:asc", "Status"],
              ["title:asc", "Title A\u2013Z"],
              ["title:desc", "Title Z\u2013A"],
              ["created:desc", "Newest"],
              ["created:asc", "Oldest"],
              ["updated:desc", "Updated"],
            ] as const
          ).map(([value, label]) => (
            <SelectItem
              key={value}
              value={value}
              className="text-[13px]"
            >
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Group by dropdown */}
      <Select
        value={viewState.groupBy}
        onValueChange={(v) =>
          onViewStateChange({ groupBy: v as IssueViewState["groupBy"] })
        }
      >
        <SelectTrigger
          className={cn(controlClassName, "w-auto gap-1.5 pr-2.5")}
          style={neutralControlStyle}
        >
          <Layers className="h-3 w-3 shrink-0" />
          <SelectValue placeholder="No grouping" />
        </SelectTrigger>
        <SelectContent
          style={{
            background: "var(--today-shell-subpanel)",
            borderColor: "var(--today-shell-border)",
            color: "var(--copper-text)",
          }}
        >
          <SelectItem value="none" className="text-[13px]">No grouping</SelectItem>
          <SelectItem value="status" className="text-[13px]">By Status</SelectItem>
          <SelectItem value="priority" className="text-[13px]">By Priority</SelectItem>
          <SelectItem value="assignee" className="text-[13px]">By Assignee</SelectItem>
        </SelectContent>
      </Select>

      <div
        className="flex h-8 items-center overflow-hidden rounded-full border"
        style={{
          borderColor:
            "color-mix(in oklab, var(--copper-border-idle) 58%, transparent)",
          background: "transparent",
        }}
      >
        <button
          className="flex h-full items-center justify-center px-2.5 transition-colors"
          style={
            viewState.viewMode === "list"
              ? {
                  background:
                    "color-mix(in oklab, var(--copper-active) 14%, transparent)",
                  color: "var(--copper-champagne)",
                }
              : {
                  color:
                    "color-mix(in oklab, var(--copper-text) 40%, transparent)",
                }
          }
          onClick={() => onViewStateChange({ viewMode: "list" })}
          title="Table view"
          aria-label="Switch to table view"
          aria-pressed={viewState.viewMode === "list"}
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          className="flex h-full items-center justify-center px-2.5 transition-colors"
          style={
            viewState.viewMode === "board"
              ? {
                  background:
                    "color-mix(in oklab, var(--copper-active) 14%, transparent)",
                  color: "var(--copper-champagne)",
                }
              : {
                  color:
                    "color-mix(in oklab, var(--copper-text) 40%, transparent)",
                }
          }
          onClick={() => onViewStateChange({ viewMode: "board" })}
          title="Board view"
          aria-label="Switch to board view"
          aria-pressed={viewState.viewMode === "board"}
        >
          <Columns3 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
