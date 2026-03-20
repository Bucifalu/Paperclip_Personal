import type { Routine, RoutineInstance } from "./routine.js";

export interface DailyNote {
  id: string;
  workspaceId: string;
  date: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TodayFocusItem {
  id: string;
  workspaceId: string;
  date: string;
  title: string;
  notes: string | null;
  areaId: string | null;
  taskId: string | null;
  position: number;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TodayTaskSummary {
  id: string;
  title: string;
  status: string;
  priority: string;
  taskType: string | null;
  dueAt: Date | null;
  scheduledFor: Date | null;
}

export interface TodayAgentInboxItem {
  id: string;
  kind: string;
  title: string;
  summary: string | null;
  occurredAt: Date | null;
}

export interface TodayRecentChat {
  id: string;
  title: string;
  latestSummary: string | null;
  updatedAt: Date;
}

export interface TodayGateSummary {
  id: string;
  type: string;
  status: string;
  requestedAt: Date | null;
}

export interface TodayRoutineInstance extends RoutineInstance {
  routine?: Routine;
}

export interface TodayPayload {
  date: string;
  note: DailyNote | null;
  focusItems: TodayFocusItem[];
  tasks: TodayTaskSummary[];
  agentInbox: TodayAgentInboxItem[];
  recentChats: TodayRecentChat[];
  pendingGates: TodayGateSummary[];
  dueRoutines: TodayRoutineInstance[];
}
