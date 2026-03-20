import { z } from "zod";

export const todayDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const getTodayQuerySchema = z.object({
  date: todayDateSchema.optional(),
});

export type GetTodayQuery = z.infer<typeof getTodayQuerySchema>;

export const upsertDailyNoteSchema = z.object({
  date: todayDateSchema,
  body: z.string(),
});

export type UpsertDailyNote = z.infer<typeof upsertDailyNoteSchema>;

export const createTodayFocusItemSchema = z.object({
  date: todayDateSchema,
  title: z.string().trim().min(1).max(160),
  notes: z.string().trim().optional().nullable(),
  areaId: z.string().uuid().optional().nullable(),
  taskId: z.string().uuid().optional().nullable(),
  position: z.number().int().min(0).optional().default(0),
});

export type CreateTodayFocusItem = z.infer<typeof createTodayFocusItemSchema>;

export const updateTodayFocusItemSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  notes: z.string().trim().optional().nullable(),
  areaId: z.string().uuid().optional().nullable(),
  taskId: z.string().uuid().optional().nullable(),
  position: z.number().int().min(0).optional(),
  completedAt: z.string().datetime().optional().nullable(),
});

export type UpdateTodayFocusItem = z.infer<typeof updateTodayFocusItemSchema>;
