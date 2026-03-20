export type RoutineFrequency = "daily" | "weekly" | "monthly";
export type RoutineInstanceStatus = "pending" | "done" | "skipped" | "task_created";

export interface RoutineRecurrence {
  frequency: RoutineFrequency;
  interval?: number;
  weekdays?: number[];
  dayOfMonth?: number | null;
}

export interface Routine {
  id: string;
  workspaceId: string;
  areaId: string | null;
  taskId: string | null;
  name: string;
  description: string | null;
  recurrence: RoutineRecurrence;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoutineInstance {
  id: string;
  routineId: string;
  workspaceId: string;
  areaId: string | null;
  taskId: string | null;
  date: string;
  status: RoutineInstanceStatus;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
