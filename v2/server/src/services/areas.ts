import { eq } from "drizzle-orm";
import type { Db } from "@paperclipai/db";
import { areas } from "@paperclipai/db";

export function areaService(db: Db) {
  return {
    list: (workspaceId: string) =>
      db.select().from(areas).where(eq(areas.workspaceId, workspaceId)),

    getById: (id: string) =>
      db
        .select()
        .from(areas)
        .where(eq(areas.id, id))
        .then((rows) => rows[0] ?? null),

    create: (workspaceId: string, data: Omit<typeof areas.$inferInsert, "workspaceId">) =>
      db
        .insert(areas)
        .values({ ...data, workspaceId })
        .returning()
        .then((rows) => rows[0]),

    update: (id: string, data: Partial<typeof areas.$inferInsert>) =>
      db
        .update(areas)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(areas.id, id))
        .returning()
        .then((rows) => rows[0] ?? null),
  };
}
