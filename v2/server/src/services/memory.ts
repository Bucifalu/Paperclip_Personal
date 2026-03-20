import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import type { Db } from "@paperclipai/db";
import { activityLog } from "@paperclipai/db";
import { notFound } from "../errors.js";
import { logActivity } from "./activity-log.js";

export function memoryService(db: Db) {
  return {
    create: async (
      workspaceId: string,
      input: {
        title: string;
        content: string;
        actorType: "agent" | "user" | "system";
        actorId: string;
        agentId?: string | null;
        runId?: string | null;
        sourceConversationId?: string | null;
        sourceMessageId?: string | null;
      },
    ) => {
      const id = randomUUID();
      const createdAt = new Date();
      await logActivity(db, {
        companyId: workspaceId,
        actorType: input.actorType,
        actorId: input.actorId,
        agentId: input.agentId ?? null,
        runId: input.runId ?? null,
        action: "memory.saved",
        entityType: "memory",
        entityId: id,
        details: {
          title: input.title,
          content: input.content,
          sourceConversationId: input.sourceConversationId ?? null,
          sourceMessageId: input.sourceMessageId ?? null,
        },
      });
      return {
        id,
        workspaceId,
        title: input.title,
        content: input.content,
        createdAt,
      };
    },

    getById: async (workspaceId: string, id: string) => {
      const row = await db
        .select()
        .from(activityLog)
        .where(
          and(
            eq(activityLog.companyId, workspaceId),
            eq(activityLog.entityType, "memory"),
            eq(activityLog.entityId, id),
          ),
        )
        .then((rows) => rows[0] ?? null);
      if (!row) throw notFound("Memory item not found");
      const details = (row.details ?? {}) as Record<string, unknown>;
      return {
        id: row.entityId,
        workspaceId: row.companyId,
        title: typeof details.title === "string" ? details.title : row.entityId,
        content: typeof details.content === "string" ? details.content : "",
        createdAt: row.createdAt,
      };
    },
  };
}
