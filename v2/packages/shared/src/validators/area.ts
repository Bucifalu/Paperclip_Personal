import { z } from "zod";

export const AREA_STATUSES = ["active", "archived"] as const;

export const createAreaSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().nullable(),
  status: z.enum(AREA_STATUSES).optional().default("active"),
});

export type CreateArea = z.infer<typeof createAreaSchema>;

export const updateAreaSchema = createAreaSchema.partial();

export type UpdateArea = z.infer<typeof updateAreaSchema>;
