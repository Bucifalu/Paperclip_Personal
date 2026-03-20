import type { Routine, TodayRoutineInstance } from "@paperclipai/shared";
import { api } from "./client";

export const routinesApi = {
  list: (workspaceId: string) =>
    api.get<Routine[]>(`/workspaces/${workspaceId}/routines`),
  create: (
    workspaceId: string,
    data: {
      areaId?: string | null;
      taskId?: string | null;
      name: string;
      description?: string | null;
      recurrence: Record<string, unknown>;
      enabled?: boolean;
    },
  ) => api.post<Routine>(`/workspaces/${workspaceId}/routines`, data),
  update: (
    id: string,
    data: {
      areaId?: string | null;
      taskId?: string | null;
      name?: string;
      description?: string | null;
      recurrence?: Record<string, unknown>;
      enabled?: boolean;
    },
  ) => api.patch<Routine>(`/routines/${id}`, data),
  listInstances: (workspaceId: string, date: string) =>
    api.get<TodayRoutineInstance[]>(
      `/workspaces/${workspaceId}/routines/instances?date=${encodeURIComponent(date)}`,
    ),
  updateInstance: (
    id: string,
    data: { status: string; taskId?: string | null; completedAt?: string | null },
  ) => api.patch<TodayRoutineInstance>(`/routine-instances/${id}`, data),
};
