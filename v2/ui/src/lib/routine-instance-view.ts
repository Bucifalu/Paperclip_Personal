type RoutineInstanceLike = {
  id: string;
  status: string;
  date: string;
  routine?: { name?: string | null } | null;
  completedAt?: string | Date | null;
};

const STATUS_ORDER: Record<string, number> = {
  pending: 0,
  task_created: 1,
  skipped: 2,
  done: 3,
};

export function sortRoutineInstancesForDate<T extends RoutineInstanceLike>(items: T[]) {
  return [...items].sort((left, right) => {
    const statusDelta = (STATUS_ORDER[left.status] ?? 99) - (STATUS_ORDER[right.status] ?? 99);
    if (statusDelta !== 0) return statusDelta;
    const leftName = left.routine?.name ?? "";
    const rightName = right.routine?.name ?? "";
    return leftName.localeCompare(rightName);
  });
}

export function getRoutineInstanceUiState(status: string) {
  switch (status) {
    case "done":
      return { label: "Done", tone: "success" as const };
    case "skipped":
      return { label: "Skipped", tone: "muted" as const };
    case "task_created":
      return { label: "Task created", tone: "accent" as const };
    default:
      return { label: "Pending", tone: "default" as const };
  }
}

export function getWorkspaceLandingPath(workspacePrefix: string) {
  return `/${workspacePrefix}/today`;
}
