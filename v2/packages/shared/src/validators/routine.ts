import { z } from "zod";

export const ROUTINE_FREQUENCIES = ["daily", "weekly", "monthly"] as const;
export const ROUTINE_INSTANCE_STATUSES = ["pending", "done", "skipped", "task_created"] as const;

export const routineRecurrenceSchema = z.object({
  frequency: z.enum(ROUTINE_FREQUENCIES),
  interval: z.number().int().min(1).optional().default(1),
  weekdays: z.array(z.number().int().min(0).max(6)).optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional().nullable(),
});

export type RoutineRecurrenceInput = z.infer<typeof routineRecurrenceSchema>;

export const createRoutineSchema = z.object({
  areaId: z.string().uuid().optional().nullable(),
  taskId: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().optional().nullable(),
  recurrence: routineRecurrenceSchema,
  enabled: z.boolean().optional().default(true),
});

export type CreateRoutine = z.infer<typeof createRoutineSchema>;

export const updateRoutineSchema = createRoutineSchema.partial();

export type UpdateRoutine = z.infer<typeof updateRoutineSchema>;

export const listRoutineInstancesQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type ListRoutineInstancesQuery = z.infer<typeof listRoutineInstancesQuerySchema>;

export const updateRoutineInstanceSchema = z.object({
  status: z.enum(ROUTINE_INSTANCE_STATUSES),
  taskId: z.string().uuid().optional().nullable(),
  completedAt: z.string().datetime().optional().nullable(),
});

export type UpdateRoutineInstance = z.infer<typeof updateRoutineInstanceSchema>;
