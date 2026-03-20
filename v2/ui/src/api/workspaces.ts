import type { Workspace } from "@paperclipai/shared";
import { api } from "./client";

export type WorkspaceStats = Record<string, { agentCount: number; issueCount: number }>;

export const workspacesApi = {
  list: () => api.get<Workspace[]>("/workspaces"),
  get: (workspaceId: string) => api.get<Workspace>(`/workspaces/${workspaceId}`),
  stats: () => api.get<WorkspaceStats>("/workspaces/stats"),
  create: (data: { name: string; description?: string | null; budgetMonthlyCents?: number }) =>
    api.post<Workspace>("/workspaces", data),
  update: (
    workspaceId: string,
    data: Partial<
      Pick<
        Workspace,
        "name" | "description" | "status" | "budgetMonthlyCents" | "requireBoardApprovalForNewAgents" | "brandColor"
      >
    >,
  ) => api.patch<Workspace>(`/workspaces/${workspaceId}`, data),
  archive: (workspaceId: string) => api.post<Workspace>(`/workspaces/${workspaceId}/archive`, {}),
  remove: (workspaceId: string) => api.delete<{ ok: true }>(`/workspaces/${workspaceId}`),
};
