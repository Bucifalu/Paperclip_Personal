import { and, asc, desc, eq } from "drizzle-orm";
import type { Db } from "@paperclipai/db";
import { activityLog, dailyNotes, todayFocusItems } from "@paperclipai/db";
import type { TodayPayload } from "@paperclipai/shared";
import { conversationService } from "./conversations.js";
import { gateService } from "./gates.js";
import { issueService } from "./issues.js";
import { routineService } from "./routines.js";

type TodayTaskInput = {
  id: string;
  title: string;
  status: string;
  priority: string;
  taskType?: string | null;
  dueAt?: Date | string | null;
  scheduledFor?: Date | string | null;
};

type ActivityInput = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown> | null;
  createdAt: Date | string | null;
};

type RecentChatInput = {
  id: string;
  title: string;
  latestSummary?: string | null;
  updatedAt: Date | string;
  isPinned?: boolean;
};

type GateInput = {
  id: string;
  type: string;
  status: string;
  createdAt: Date | string | null;
};

function toDate(value: Date | string | null | undefined) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dayBounds(date: string) {
  return {
    start: new Date(`${date}T00:00:00.000Z`),
    end: new Date(`${date}T23:59:59.999Z`),
  };
}

function taskPriorityRank(priority: string) {
  switch (priority) {
    case "critical":
      return 0;
    case "high":
      return 1;
    case "medium":
      return 2;
    case "low":
      return 3;
    default:
      return 4;
  }
}

function taskUrgencyRank(task: TodayTaskInput, date: string) {
  const { start, end } = dayBounds(date);
  const dueAt = toDate(task.dueAt);
  const scheduledFor = toDate(task.scheduledFor);

  if (dueAt && dueAt < start) return 0;
  if (dueAt && dueAt <= end) return 1;
  if (scheduledFor && scheduledFor <= end) return 2;
  return 99;
}

export function aggregateTodayTasks(tasks: TodayTaskInput[], date: string) {
  return tasks
    .filter((task) => !["done", "cancelled"].includes(task.status))
    .filter((task) => taskUrgencyRank(task, date) < 99)
    .sort((left, right) => {
      const urgency = taskUrgencyRank(left, date) - taskUrgencyRank(right, date);
      if (urgency !== 0) return urgency;
      const leftWhen = toDate(left.dueAt) ?? toDate(left.scheduledFor);
      const rightWhen = toDate(right.dueAt) ?? toDate(right.scheduledFor);
      const whenDelta = (leftWhen?.getTime() ?? Number.MAX_SAFE_INTEGER) - (rightWhen?.getTime() ?? Number.MAX_SAFE_INTEGER);
      if (whenDelta !== 0) return whenDelta;
      return taskPriorityRank(left.priority) - taskPriorityRank(right.priority);
    })
    .slice(0, 12)
    .map((task) => ({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      taskType: task.taskType ?? null,
      dueAt: toDate(task.dueAt),
      scheduledFor: toDate(task.scheduledFor),
    }));
}

export function aggregateAgentInbox(activity: ActivityInput[]) {
  const relevant = activity
    .filter((item) => {
      if (item.action === "gate.created") return true;
      if (item.action === "agent.paused" || item.action === "agent.terminated") return true;
      if (item.action === "heartbeat.cancelled") return true;
      return item.action === "task.updated" && item.details?.status === "blocked";
    })
    .sort((left, right) => (toDate(right.createdAt)?.getTime() ?? 0) - (toDate(left.createdAt)?.getTime() ?? 0))
    .slice(0, 5);

  return relevant.map((item) => {
    if (item.action === "gate.created") {
      return {
        id: item.entityId,
        kind: "gate",
        title: "Gate pending",
        summary: typeof item.details?.type === "string" ? item.details.type : null,
        occurredAt: toDate(item.createdAt),
      };
    }

    if (item.action === "task.updated") {
      return {
        id: item.entityId,
        kind: "task",
        title: "Task blocked",
        summary: typeof item.details?.title === "string" ? item.details.title : null,
        occurredAt: toDate(item.createdAt),
      };
    }

    return {
      id: item.entityId,
      kind: item.entityType,
      title: item.action === "heartbeat.cancelled" ? "Run cancelled" : "Agent needs attention",
      summary:
        typeof item.details?.name === "string"
          ? item.details.name
          : typeof item.details?.title === "string"
            ? item.details.title
            : null,
      occurredAt: toDate(item.createdAt),
    };
  });
}

export function aggregateRecentChats(chats: RecentChatInput[]) {
  return chats
    .sort((left, right) => {
      const pinDelta = Number(Boolean(right.isPinned)) - Number(Boolean(left.isPinned));
      if (pinDelta !== 0) return pinDelta;
      return (toDate(right.updatedAt)?.getTime() ?? 0) - (toDate(left.updatedAt)?.getTime() ?? 0);
    })
    .slice(0, 5)
    .map((chat) => ({
      id: chat.id,
      title: chat.title,
      latestSummary: chat.latestSummary ?? null,
      updatedAt: toDate(chat.updatedAt) ?? new Date(0),
    }));
}

export function summarizePendingGates(gates: GateInput[]) {
  return gates
    .filter((gate) => gate.status === "pending")
    .sort((left, right) => (toDate(right.createdAt)?.getTime() ?? 0) - (toDate(left.createdAt)?.getTime() ?? 0))
    .slice(0, 5)
    .map((gate) => ({
      id: gate.id,
      type: gate.type,
      status: gate.status,
      requestedAt: toDate(gate.createdAt),
    }));
}

function normalizeFocusItemPatch(
  patch: Partial<typeof todayFocusItems.$inferInsert> & { completedAt?: string | Date | null },
) {
  const normalized: Partial<typeof todayFocusItems.$inferInsert> = {
    ...patch,
    updatedAt: new Date(),
  };

  if (patch.completedAt !== undefined) {
    normalized.completedAt = patch.completedAt ? new Date(patch.completedAt) : null;
  }

  return normalized;
}

export function todayService(db: Db) {
  const routinesSvc = routineService(db);
  const issuesSvc = issueService(db);
  const conversationsSvc = conversationService(db);
  const gatesSvc = gateService(db);

  return {
    getToday: async (workspaceId: string, date: string): Promise<TodayPayload> => {
      const [note] = await db
        .select()
        .from(dailyNotes)
        .where(and(eq(dailyNotes.workspaceId, workspaceId), eq(dailyNotes.date, date)));

      const focusItems = await db
        .select()
        .from(todayFocusItems)
        .where(and(eq(todayFocusItems.workspaceId, workspaceId), eq(todayFocusItems.date, date)))
        .orderBy(asc(todayFocusItems.position), asc(todayFocusItems.createdAt));

      const dueRoutines = await routinesSvc.listInstances(workspaceId, date);
      const tasks = aggregateTodayTasks(
        await issuesSvc.list(workspaceId, {
          status: "backlog,todo,in_progress,in_review,paused,blocked",
        }),
        date,
      );
      const recentChats = aggregateRecentChats(await conversationsSvc.list(workspaceId));
      const pendingGates = summarizePendingGates(await gatesSvc.list(workspaceId, "pending"));
      const agentInbox = aggregateAgentInbox(
        await db
          .select({
            id: activityLog.id,
            action: activityLog.action,
            entityType: activityLog.entityType,
            entityId: activityLog.entityId,
            details: activityLog.details,
            createdAt: activityLog.createdAt,
          })
          .from(activityLog)
          .where(eq(activityLog.companyId, workspaceId))
          .orderBy(desc(activityLog.createdAt))
          .limit(20),
      );

      return {
        date,
        note: note ?? null,
        focusItems,
        tasks,
        agentInbox,
        recentChats,
        pendingGates,
        dueRoutines,
      };
    },

    upsertNote: async (
      workspaceId: string,
      data: Pick<typeof dailyNotes.$inferInsert, "date" | "body">,
    ) =>
      db
        .insert(dailyNotes)
        .values({
          workspaceId,
          date: data.date,
          body: data.body,
        })
        .onConflictDoUpdate({
          target: [dailyNotes.workspaceId, dailyNotes.date],
          set: {
            body: data.body,
            updatedAt: new Date(),
          },
        })
        .returning()
        .then((rows) => rows[0]),

    createFocusItem: (workspaceId: string, data: Omit<typeof todayFocusItems.$inferInsert, "workspaceId">) =>
      db
        .insert(todayFocusItems)
        .values({ ...data, workspaceId })
        .returning()
        .then((rows) => rows[0]),

    getFocusItemById: (id: string) =>
      db
        .select()
        .from(todayFocusItems)
        .where(eq(todayFocusItems.id, id))
        .then((rows) => rows[0] ?? null),

    updateFocusItem: (
      id: string,
      patch: Partial<typeof todayFocusItems.$inferInsert> & { completedAt?: string | Date | null },
    ) =>
      db
        .update(todayFocusItems)
        .set(normalizeFocusItemPatch(patch))
        .where(eq(todayFocusItems.id, id))
        .returning()
        .then((rows) => rows[0] ?? null),

    deleteFocusItem: (id: string) =>
      db
        .delete(todayFocusItems)
        .where(eq(todayFocusItems.id, id))
        .returning()
        .then((rows) => rows[0] ?? null),
  };
}
