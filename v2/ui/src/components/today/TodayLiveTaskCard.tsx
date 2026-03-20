import type { TodayTaskSummary } from "@paperclipai/shared";
import { CheckCheck, CircleDot, Flame, PauseCircle, ShieldAlert } from "lucide-react";
import { Link } from "@/lib/router";

const LIVE_STATUSES = new Set(["in_progress", "in_review"]);

function asDate(value: Date | string | null) {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatTaskMeta(task: TodayTaskSummary) {
  const scheduledFor = asDate(task.scheduledFor as Date | string | null);
  const dueAt = asDate(task.dueAt as Date | string | null);
  const schedule =
    scheduledFor
      ? scheduledFor.toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : dueAt
        ? `Due ${dueAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
        : null;

  return [
    task.taskType ? task.taskType.replaceAll("_", " ") : "Task",
    task.priority,
    schedule,
  ].filter(Boolean).join(" • ");
}

function LiveIcon({ status }: { status: string }) {
  if (status === "blocked") return <ShieldAlert className="h-4 w-4" />;
  if (status === "paused") return <PauseCircle className="h-4 w-4" />;
  if (status === "done") return <CheckCheck className="h-4 w-4" />;
  if (LIVE_STATUSES.has(status)) return <Flame className="h-4 w-4" />;
  return <CircleDot className="h-4 w-4" />;
}

function statusLabel(status: string) {
  if (status === "in_review") return "Review";
  if (status === "in_progress") return "Active";
  return status.replaceAll("_", " ");
}

export function TodayLiveTaskCard({ task }: { task: TodayTaskSummary }) {
  const isLive = LIVE_STATUSES.has(task.status);

  return (
    <Link to={`/tasks/${task.id}`} className="today-agent-capsule no-underline">
      <div
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border"
        style={{
          borderColor: isLive
            ? "color-mix(in oklab, var(--copper-active) 36%, var(--copper-border-idle))"
            : "color-mix(in oklab, white 7%, var(--copper-border-idle))",
          background: isLive
            ? "color-mix(in oklab, var(--copper-active) 10%, transparent)"
            : "color-mix(in oklab, white 4%, transparent)",
          color: isLive
            ? "var(--copper-active)"
            : "color-mix(in oklab, var(--copper-text) 54%, transparent)",
        }}
      >
        <LiveIcon status={task.status} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" style={{ color: "var(--copper-text)" }}>
          {task.title}
        </p>
        <p
          className="mt-1 truncate text-xs"
          style={{ color: "color-mix(in oklab, var(--copper-text) 38%, transparent)" }}
        >
          {formatTaskMeta(task)}
        </p>
      </div>

      <span
        className="today-agent-status"
        style={{
          color: isLive ? "var(--copper-active)" : "color-mix(in oklab, var(--copper-text) 44%, transparent)",
          background: isLive
            ? "color-mix(in oklab, var(--copper-active) 10%, transparent)"
            : "color-mix(in oklab, white 4%, transparent)",
        }}
      >
        {statusLabel(task.status)}
      </span>
    </Link>
  );
}
