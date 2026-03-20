import type { Task } from "@paperclipai/shared";
import { api } from "./client";

export const tasksApi = {
  list: (
    workspaceId: string,
    filters?: {
      status?: string;
      projectId?: string;
      assigneeAgentId?: string;
      assigneeUserId?: string;
      touchedByUserId?: string;
      unreadForUserId?: string;
      labelId?: string;
      q?: string;
    },
  ) => {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.projectId) params.set("projectId", filters.projectId);
    if (filters?.assigneeAgentId) params.set("assigneeAgentId", filters.assigneeAgentId);
    if (filters?.assigneeUserId) params.set("assigneeUserId", filters.assigneeUserId);
    if (filters?.touchedByUserId) params.set("touchedByUserId", filters.touchedByUserId);
    if (filters?.unreadForUserId) params.set("unreadForUserId", filters.unreadForUserId);
    if (filters?.labelId) params.set("labelId", filters.labelId);
    if (filters?.q) params.set("q", filters.q);
    const qs = params.toString();
    return api.get<Task[]>(`/workspaces/${workspaceId}/tasks${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) => api.get<Task>(`/tasks/${id}`),
  create: (workspaceId: string, data: Record<string, unknown>) =>
    api.post<Task>(`/workspaces/${workspaceId}/tasks`, data),
  update: (id: string, data: Record<string, unknown>) => api.patch<Task>(`/tasks/${id}`, data),
};
