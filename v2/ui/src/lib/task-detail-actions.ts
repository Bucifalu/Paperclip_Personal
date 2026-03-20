import type { Issue, IssueStatus } from "@paperclipai/shared";

const TERMINAL_TASK_STATUSES = new Set<IssueStatus>(["done", "cancelled"]);
const RESUME_FALLBACK_STATUS: IssueStatus = "todo";

export const taskStatusOptions: Array<{ value: IssueStatus; label: string }> = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "paused", label: "Paused" },
  { value: "in_review", label: "In Review" },
  { value: "blocked", label: "Blocked" },
  { value: "done", label: "Done" },
  { value: "cancelled", label: "Cancelled" },
];

function isResumeCandidate(status: IssueStatus | null | undefined): status is IssueStatus {
  if (!status) return false;
  return status !== "paused" && !TERMINAL_TASK_STATUSES.has(status);
}

export function buildPauseTaskUpdate(
  issue: Pick<Issue, "status" | "pausedPreviousStatus">,
): { status: "paused"; pauseReason: string } | null {
  if (issue.status === "paused" || TERMINAL_TASK_STATUSES.has(issue.status)) {
    return null;
  }

  return {
    status: "paused",
    pauseReason: "Paused by owner",
  };
}

export function buildResumeTaskUpdate(
  issue: Pick<Issue, "status" | "pausedPreviousStatus">,
): { status: IssueStatus } | null {
  if (issue.status !== "paused") {
    return null;
  }

  return {
    status: isResumeCandidate(issue.pausedPreviousStatus)
      ? issue.pausedPreviousStatus
      : RESUME_FALLBACK_STATUS,
  };
}
