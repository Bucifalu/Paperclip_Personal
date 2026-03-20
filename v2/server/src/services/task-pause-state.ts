type TaskPausePatch = {
  pausedAt: Date | null;
  pausedByAgentId: string | null;
  pausedByUserId: string | null;
  pauseReason: string | null;
  pausedPreviousStatus: string | null;
};

interface DeriveTaskPausePatchInput {
  existingStatus: string;
  existingPausedPreviousStatus: string | null | undefined;
  nextStatus: string | null | undefined;
  actorAgentId: string | null | undefined;
  actorUserId: string | null | undefined;
  pauseReason: string | null | undefined;
  now?: Date;
}

export function isPausedTaskStatus(status: string | null | undefined) {
  return status === "paused";
}

export function deriveTaskPausePatch(input: DeriveTaskPausePatchInput): Partial<TaskPausePatch> {
  const { existingStatus, existingPausedPreviousStatus, nextStatus } = input;

  if (!nextStatus) return {};

  if (isPausedTaskStatus(nextStatus)) {
    const now = input.now ?? new Date();
    return {
      pausedAt: now,
      pausedByAgentId: input.actorAgentId ?? null,
      pausedByUserId: input.actorUserId ?? null,
      pauseReason: input.pauseReason ?? null,
      pausedPreviousStatus: isPausedTaskStatus(existingStatus)
        ? existingPausedPreviousStatus ?? "todo"
        : existingStatus,
    };
  }

  if (isPausedTaskStatus(existingStatus)) {
    return {
      pausedAt: null,
      pausedByAgentId: null,
      pausedByUserId: null,
      pauseReason: null,
      pausedPreviousStatus: null,
    };
  }

  return {};
}
