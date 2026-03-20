import type {
  DailyNote,
  TodayFocusItem,
  TodayPayload,
} from "@paperclipai/shared";
import { api } from "./client";

export const todayApi = {
  get: (workspaceId: string, date: string) =>
    api.get<TodayPayload>(`/workspaces/${workspaceId}/today?date=${encodeURIComponent(date)}`),
  upsertNote: (workspaceId: string, data: { date: string; body: string }) =>
    api.put<DailyNote>(`/workspaces/${workspaceId}/today/note`, data),
  createFocusItem: (
    workspaceId: string,
    data: {
      date: string;
      title: string;
      notes?: string | null;
      areaId?: string | null;
      taskId?: string | null;
      position?: number;
    },
  ) => api.post<TodayFocusItem>(`/workspaces/${workspaceId}/today/focus`, data),
  updateFocusItem: (
    id: string,
    data: {
      title?: string;
      notes?: string | null;
      areaId?: string | null;
      taskId?: string | null;
      position?: number;
      completedAt?: string | null;
    },
  ) => api.patch<TodayFocusItem>(`/today/focus/${id}`, data),
  deleteFocusItem: (id: string) => api.delete<void>(`/today/focus/${id}`),
};
