import type { Area } from "@paperclipai/shared";
import { api } from "./client";

export const areasApi = {
  list: (workspaceId: string) => api.get<Area[]>(`/workspaces/${workspaceId}/areas`),
  create: (workspaceId: string, data: Record<string, unknown>) =>
    api.post<Area>(`/workspaces/${workspaceId}/areas`, data),
  update: (id: string, data: Record<string, unknown>) => api.patch<Area>(`/areas/${id}`, data),
};
