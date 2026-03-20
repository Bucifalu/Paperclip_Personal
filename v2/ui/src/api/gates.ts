import type { Gate } from "@paperclipai/shared";
import { api } from "./client";

export const gatesApi = {
  list: (workspaceId: string, status?: string) =>
    api.get<Gate[]>(
      `/workspaces/${workspaceId}/gates${status ? `?status=${encodeURIComponent(status)}` : ""}`,
    ),
  create: (workspaceId: string, data: Record<string, unknown>) =>
    api.post<Gate>(`/workspaces/${workspaceId}/gates`, data),
  get: (id: string) => api.get<Gate>(`/gates/${id}`),
  approve: (id: string, decisionNote?: string) =>
    api.post<Gate>(`/gates/${id}/approve`, { decisionNote }),
  reject: (id: string, decisionNote?: string) =>
    api.post<Gate>(`/gates/${id}/reject`, { decisionNote }),
};
