import { api } from "./client";

export interface BrainMemoryItem {
  id: string;
  companyId: string;
  userId: string;
  projectId?: string;
  title: string;
  summary: string;
  links: string[];
  createdAt: string;
  updatedAt: string;
}

export const brainApi = {
  saveMemory: (body: { companyId: string; projectId?: string; decision: unknown }) =>
    api.post<BrainMemoryItem>("/brain/memories", body),
  retrieve: (params: {
    companyId: string;
    q: string;
    projectId?: string;
    limit?: number;
  }) => {
    const query = new URLSearchParams();
    query.set("companyId", params.companyId);
    query.set("q", params.q);
    if (params.projectId) query.set("projectId", params.projectId);
    if (params.limit) query.set("limit", String(params.limit));
    return api.get<BrainMemoryItem[]>(`/brain/memories?${query.toString()}`);
  },
};
