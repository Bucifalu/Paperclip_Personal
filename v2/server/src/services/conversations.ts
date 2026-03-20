import { asc, desc, eq, inArray } from "drizzle-orm";
import type { Db } from "@paperclipai/db";
import {
  activityLog,
  conversationMemoryLinks,
  conversationMessages,
  conversations,
  conversationSummaries,
  issues,
} from "@paperclipai/db";
import type { ConversationMessage } from "@paperclipai/shared";
import { notFound } from "../errors.js";

function summarizeSnippet(value: string, maxLength = 120) {
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length <= maxLength ? normalized : `${normalized.slice(0, maxLength - 1)}…`;
}

function recoveryRoleLabel(role: ConversationMessage["role"]) {
  return role;
}

function summaryRoleLabel(role: ConversationMessage["role"]) {
  switch (role) {
    case "user":
      return "Owner";
    case "agent":
      return "Agent";
    case "system":
      return "System";
    case "delegation":
      return "Delegation";
    default:
      return "Agent";
  }
}

export function buildDeterministicConversationSummaryRecord(input: {
  conversationId: string;
  workspaceId: string;
  messages: ConversationMessage[];
}) {
  const messages = [...input.messages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  if (messages.length === 0) {
    return {
      conversationId: input.conversationId,
      workspaceId: input.workspaceId,
      latestMessageId: null,
      summary: "No conversation history yet.",
      messageCount: 0,
    };
  }

  const ownerMessage = messages.find((message) => message.role === "user") ?? messages[0]!;
  const latestMessage = messages[messages.length - 1]!;
  const latestAgentMessage = [...messages].reverse().find((message) => message.role !== "user") ?? latestMessage;

  return {
    conversationId: input.conversationId,
    workspaceId: input.workspaceId,
    latestMessageId: latestMessage.id,
    summary:
      `${summaryRoleLabel(ownerMessage.role)} asked: ${summarizeSnippet(ownerMessage.content)} ` +
      `Latest ${summaryRoleLabel(latestAgentMessage.role)} update: ${summarizeSnippet(latestAgentMessage.content)}`,
    messageCount: messages.length,
  };
}

export function buildConversationRecoveryContext(input: {
  latestSummary: string | null;
  messages: ConversationMessage[];
  recentMessageCount?: number;
}) {
  const recentMessageCount = input.recentMessageCount ?? 4;
  const messages = [...input.messages]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .slice(-recentMessageCount)
    .map((message) => `${recoveryRoleLabel(message.role)}: ${message.content}`);

  return {
    latestSummary: input.latestSummary,
    recentMessages: messages,
    usedFullTranscript: false,
  };
}

export function conversationService(db: Db) {
  async function latestSummaryMap(conversationIds: string[]) {
    if (conversationIds.length === 0) return new Map<string, string | null>();
    const rows = await db
      .select()
      .from(conversationSummaries)
      .orderBy(desc(conversationSummaries.createdAt));

    const map = new Map<string, string | null>();
    for (const row of rows) {
      if (!conversationIds.includes(row.conversationId)) continue;
      if (!map.has(row.conversationId)) {
        map.set(row.conversationId, row.summary);
      }
    }
    return map;
  }

  async function listLinks(conversationId: string, workspaceId: string) {
    const rows = await db
      .select()
      .from(conversationMemoryLinks)
      .where(eq(conversationMemoryLinks.conversationId, conversationId))
      .orderBy(asc(conversationMemoryLinks.createdAt));

    const taskIds = rows.map((row) => row.taskId).filter((value): value is string => Boolean(value));
    const memoryIds = rows.map((row) => row.memoryItemId).filter((value): value is string => Boolean(value));

    const taskMap = new Map<string, { id: string; title: string }>();
    if (taskIds.length > 0) {
      const taskRows = await db
        .select({ id: issues.id, title: issues.title })
        .from(issues)
        .where(inArray(issues.id, taskIds));
      for (const row of taskRows) taskMap.set(row.id, row);
    }

    const memoryMap = new Map<string, { id: string; title: string; content: string | null }>();
    if (memoryIds.length > 0) {
      const memoryRows = await db
        .select({
          entityId: activityLog.entityId,
          details: activityLog.details,
        })
        .from(activityLog)
        .where(
          inArray(activityLog.entityId, memoryIds),
        );
      for (const row of memoryRows) {
        const details = (row.details ?? {}) as Record<string, unknown>;
        memoryMap.set(row.entityId, {
          id: row.entityId,
          title: typeof details.title === "string" ? details.title : row.entityId,
          content: typeof details.content === "string" ? details.content : null,
        });
      }
    }

    return rows.map((row) => ({
      ...row,
      task: row.taskId ? (taskMap.get(row.taskId) ?? null) : null,
      memory: row.memoryItemId ? (memoryMap.get(row.memoryItemId) ?? null) : null,
      workspaceId,
    }));
  }

  return {
    list: async (
      workspaceId: string,
      filters?: {
        q?: string;
        includeArchived?: boolean;
      },
    ) => {
      const rows = await db
        .select()
        .from(conversations)
        .where(eq(conversations.workspaceId, workspaceId))
        .orderBy(desc(conversations.isPinned), desc(conversations.updatedAt));
      const summaries = await latestSummaryMap(rows.map((row) => row.id));
      const includeArchived = filters?.includeArchived ?? false;
      const query = filters?.q?.trim().toLowerCase() ?? "";

      return rows
        .map((row) => ({
          ...row,
          latestSummary: summaries.get(row.id) ?? null,
        }))
        .filter((row) => {
          if (!includeArchived && row.isArchived) return false;
          if (!query) return true;
          return row.title.toLowerCase().includes(query) || (row.latestSummary ?? "").toLowerCase().includes(query);
        });
    },

    create: async (workspaceId: string, data: typeof conversations.$inferInsert) => {
      const [created] = await db
        .insert(conversations)
        .values({
          workspaceId,
          agentId: data.agentId,
          areaId: data.areaId ?? null,
          projectId: data.projectId ?? null,
          taskId: data.taskId ?? null,
          title: data.title?.trim() || "New chat",
        })
        .returning();
      return created;
    },

    getById: async (id: string) => {
      const conversation = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, id))
        .then((rows) => rows[0] ?? null);
      if (!conversation) return null;

      const messages = await db
        .select()
        .from(conversationMessages)
        .where(eq(conversationMessages.conversationId, id))
        .orderBy(asc(conversationMessages.createdAt));
      const summaries = await latestSummaryMap([id]);

      return {
        ...conversation,
        latestSummary: summaries.get(id) ?? null,
        messages,
        links: await listLinks(id, conversation.workspaceId),
      };
    },

    addMessage: async (
      conversationId: string,
      input: {
        role: string;
        content: string;
        runId?: string | null;
        metadata?: Record<string, unknown> | null;
      },
    ) => {
      const conversation = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, conversationId))
        .then((rows) => rows[0] ?? null);
      if (!conversation) {
        throw notFound("Conversation not found");
      }

      const [message] = await db
        .insert(conversationMessages)
        .values({
          conversationId,
          workspaceId: conversation.workspaceId,
          agentId: conversation.agentId,
          runId: input.runId ?? null,
          role: input.role,
          content: input.content,
          metadata: input.metadata ?? null,
        })
        .returning();

      await db
        .update(conversations)
        .set({
          updatedAt: new Date(),
        })
        .where(eq(conversations.id, conversationId));

      return message;
    },

    createLink: async (
      conversationId: string,
      messageId: string,
      input: {
        linkType: "task" | "memory";
        taskId?: string | null;
        memoryItemId?: string | null;
      },
    ) => {
      const conversation = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, conversationId))
        .then((rows) => rows[0] ?? null);
      if (!conversation) throw notFound("Conversation not found");

      const [link] = await db
        .insert(conversationMemoryLinks)
        .values({
          conversationId,
          messageId,
          workspaceId: conversation.workspaceId,
          linkType: input.linkType,
          taskId: input.taskId ?? null,
          memoryItemId: input.memoryItemId ?? null,
        })
        .returning();
      return link;
    },

    refreshSummary: async (conversationId: string) => {
      const conversation = await db
        .select()
        .from(conversations)
        .where(eq(conversations.id, conversationId))
        .then((rows) => rows[0] ?? null);
      if (!conversation) {
        throw notFound("Conversation not found");
      }

      const messages = await db
        .select()
        .from(conversationMessages)
        .where(eq(conversationMessages.conversationId, conversationId))
        .orderBy(asc(conversationMessages.createdAt));
      const record = buildDeterministicConversationSummaryRecord({
        conversationId,
        workspaceId: conversation.workspaceId,
        messages: messages as ConversationMessage[],
      });

      if (!record.latestMessageId) return null;

      const [summary] = await db
        .insert(conversationSummaries)
        .values({
          conversationId: record.conversationId,
          workspaceId: record.workspaceId,
          latestMessageId: record.latestMessageId,
          summary: record.summary,
          messageCount: record.messageCount,
        })
        .returning();

      return summary;
    },

    getRecoveryContext: async (conversationId: string, recentMessageCount = 4) => {
      const messages = await db
        .select()
        .from(conversationMessages)
        .where(eq(conversationMessages.conversationId, conversationId))
        .orderBy(asc(conversationMessages.createdAt));
      const summaries = await latestSummaryMap([conversationId]);
      return buildConversationRecoveryContext({
        latestSummary: summaries.get(conversationId) ?? null,
        messages: messages as ConversationMessage[],
        recentMessageCount,
      });
    },

    update: async (id: string, patch: Partial<typeof conversations.$inferInsert>) => {
      const updatePatch: Partial<typeof conversations.$inferInsert> = {
        updatedAt: new Date(),
      };

      if (patch.title !== undefined) {
        updatePatch.title = patch.title?.trim() || "New chat";
      }
      if (patch.isPinned !== undefined) {
        updatePatch.isPinned = patch.isPinned;
      }
      if (patch.isArchived !== undefined) {
        updatePatch.isArchived = patch.isArchived;
        updatePatch.archivedAt = patch.isArchived ? new Date() : null;
      }

      return db
        .update(conversations)
        .set(updatePatch)
        .where(eq(conversations.id, id))
        .returning()
        .then((rows) => rows[0] ?? null);
    },
  };
}
