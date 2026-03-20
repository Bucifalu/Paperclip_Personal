import type { DashboardSummary, Issue } from "@paperclipai/shared";
import { Link } from "@/lib/router";
import { StatusBadge } from "./StatusBadge";
import { issueUrl } from "../lib/utils";

interface TodayPanelProps {
  summary: DashboardSummary | undefined;
  tasksNeedingAttention: Issue[];
}

function getTodayMessage(summary: DashboardSummary | undefined) {
  if (!summary) return "Waiting for live workspace data.";
  if (summary.tasks.blocked > 0) {
    return `Resolve ${summary.tasks.blocked} blocked item${summary.tasks.blocked === 1 ? "" : "s"} first.`;
  }
  if (summary.pendingApprovals > 0) {
    return `There ${summary.pendingApprovals === 1 ? "is" : "are"} ${summary.pendingApprovals} approval${summary.pendingApprovals === 1 ? "" : "s"} waiting for review.`;
  }
  if (summary.tasks.inProgress > 0) {
    return `Keep momentum on ${summary.tasks.inProgress} task${summary.tasks.inProgress === 1 ? "" : "s"} already in motion.`;
  }
  if (summary.tasks.open > 0) {
    return `Pick the next task from ${summary.tasks.open} open item${summary.tasks.open === 1 ? "" : "s"}.`;
  }
  return "No urgent work is surfaced right now.";
}

export function TodayPanel({ summary, tasksNeedingAttention }: TodayPanelProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Today</p>
          <h2 className="mt-2 text-lg font-semibold text-foreground">What needs attention now</h2>
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{getTodayMessage(summary)}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-background px-4 py-3">
          <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Open</div>
          <div className="mt-2 text-2xl font-semibold text-foreground">{summary?.tasks.open ?? 0}</div>
        </div>
        <div className="rounded-lg border border-border bg-background px-4 py-3">
          <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">In Progress</div>
          <div className="mt-2 text-2xl font-semibold text-foreground">{summary?.tasks.inProgress ?? 0}</div>
        </div>
        <div className="rounded-lg border border-border bg-background px-4 py-3">
          <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Blocked / Review</div>
          <div className="mt-2 text-2xl font-semibold text-foreground">
            {(summary?.tasks.blocked ?? 0) + (summary?.pendingApprovals ?? 0)}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <div className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Tasks Needing Attention
        </div>
        {tasksNeedingAttention.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-4 py-4 text-sm text-muted-foreground">
            No urgent tasks surfaced yet.
          </div>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-background">
            {tasksNeedingAttention.map((task) => (
              <Link
                key={task.id}
                to={issueUrl(task)}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent/30"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-foreground">{task.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {task.identifier ?? task.id.slice(0, 8)}
                  </div>
                </div>
                <StatusBadge status={task.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
