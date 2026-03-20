import { and, asc, eq } from "drizzle-orm";
import type { Db } from "@paperclipai/db";
import { routineInstances, routines } from "@paperclipai/db";
import type { RoutineInstanceStatus, RoutineRecurrence, TodayRoutineInstance } from "@paperclipai/shared";

function parseDateOnly(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function isRoutineDueOnDate(recurrence: RoutineRecurrence, date: string) {
  const current = parseDateOnly(date);
  const dayOfWeek = current.getUTCDay();
  const dayOfMonth = current.getUTCDate();

  switch (recurrence.frequency) {
    case "daily":
      return true;
    case "weekly":
      return recurrence.weekdays && recurrence.weekdays.length > 0
        ? recurrence.weekdays.includes(dayOfWeek)
        : true;
    case "monthly":
      return dayOfMonth === (recurrence.dayOfMonth ?? 1);
    default:
      return false;
  }
}

function normalizeRoutineInstancePatch(
  patch: Partial<typeof routineInstances.$inferInsert> & { completedAt?: string | Date | null },
) {
  const normalized: Partial<typeof routineInstances.$inferInsert> = {
    ...patch,
    updatedAt: new Date(),
  };

  if (patch.completedAt !== undefined) {
    normalized.completedAt = patch.completedAt ? new Date(patch.completedAt) : null;
  }

  if (patch.status === "done" && patch.completedAt === undefined) {
    normalized.completedAt = new Date();
  }

  if (patch.status && patch.status !== "done" && patch.completedAt === undefined) {
    normalized.completedAt = null;
  }

  return normalized;
}

export function routineService(db: Db) {
  return {
    list: (workspaceId: string) =>
      db.select().from(routines).where(eq(routines.workspaceId, workspaceId)).orderBy(asc(routines.name)),

    getById: (id: string) =>
      db
        .select()
        .from(routines)
        .where(eq(routines.id, id))
        .then((rows) => rows[0] ?? null),

    create: (workspaceId: string, data: Omit<typeof routines.$inferInsert, "workspaceId">) =>
      db
        .insert(routines)
        .values({ ...data, workspaceId })
        .returning()
        .then((rows) => rows[0]),

    update: (id: string, data: Partial<typeof routines.$inferInsert>) =>
      db
        .update(routines)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(routines.id, id))
        .returning()
        .then((rows) => rows[0] ?? null),

    getInstanceById: (id: string) =>
      db
        .select()
        .from(routineInstances)
        .where(eq(routineInstances.id, id))
        .then((rows) => rows[0] ?? null),

    listInstances: async (workspaceId: string, date: string): Promise<TodayRoutineInstance[]> => {
      const enabledRoutines = await db
        .select()
        .from(routines)
        .where(and(eq(routines.workspaceId, workspaceId), eq(routines.enabled, true)))
        .orderBy(asc(routines.name));

      const dueRoutines = enabledRoutines.filter((routine) => isRoutineDueOnDate(routine.recurrence, date));
      const existingInstances = await db
        .select()
        .from(routineInstances)
        .where(and(eq(routineInstances.workspaceId, workspaceId), eq(routineInstances.date, date)));

      const existingByRoutineId = new Map(existingInstances.map((instance) => [instance.routineId, instance]));
      const missingRoutines = dueRoutines.filter((routine) => !existingByRoutineId.has(routine.id));

      if (missingRoutines.length > 0) {
        const inserted = await db
          .insert(routineInstances)
          .values(
            missingRoutines.map((routine) => ({
              routineId: routine.id,
              workspaceId,
              areaId: routine.areaId ?? null,
              taskId: routine.taskId ?? null,
              date,
              status: "pending",
            })),
          )
          .returning();

        for (const instance of inserted) {
          existingByRoutineId.set(instance.routineId, instance);
        }
      }

      return dueRoutines.map((routine) => {
        const instance = existingByRoutineId.get(routine.id)!;
        return {
          ...instance,
          status: instance.status as RoutineInstanceStatus,
          routine,
        };
      });
    },

    updateInstance: (id: string, patch: Partial<typeof routineInstances.$inferInsert> & { completedAt?: string | Date | null }) =>
      db
        .update(routineInstances)
        .set(normalizeRoutineInstancePatch(patch))
        .where(eq(routineInstances.id, id))
        .returning()
        .then((rows) => rows[0] ?? null),
  };
}
