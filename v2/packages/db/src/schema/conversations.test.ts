import { describe, expect, it } from "vitest";
import {
  conversationMemoryLinks,
  conversationMessages,
  conversations,
  conversationSummaries,
} from "./index.js";
import {
  createConversationSchema,
  sendConversationMessageSchema,
  type Conversation,
  type ConversationMemoryLink,
  type ConversationMessage,
  type ConversationSummary,
} from "@paperclipai/shared";

describe("conversation schema exports", () => {
  it("exposes workspace-first conversation tables", () => {
    expect(conversations.workspaceId.name).toBe("workspace_id");
    expect(conversations.agentId.name).toBe("agent_id");
    expect(conversations.areaId.name).toBe("area_id");
    expect(conversations.projectId.name).toBe("project_id");
    expect(conversations.taskId.name).toBe("task_id");

    expect(conversationMessages.conversationId.name).toBe("conversation_id");
    expect(conversationMessages.runId.name).toBe("run_id");
    expect(conversationMessages.role.name).toBe("role");

    expect(conversationSummaries.conversationId.name).toBe("conversation_id");
    expect(conversationMemoryLinks.messageId.name).toBe("message_id");
  });

  it("exports shared conversation contracts", () => {
    const conversation: Conversation = {
      id: "11111111-1111-4111-8111-111111111111",
      workspaceId: "22222222-2222-4222-8222-222222222222",
      agentId: "33333333-3333-4333-8333-333333333333",
      areaId: null,
      projectId: null,
      taskId: null,
      title: "Planner chat",
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: new Date("2026-03-12T00:00:00.000Z"),
      updatedAt: new Date("2026-03-12T00:00:00.000Z"),
    };
    const message: ConversationMessage = {
      id: "44444444-4444-4444-8444-444444444444",
      conversationId: conversation.id,
      workspaceId: conversation.workspaceId,
      agentId: conversation.agentId,
      runId: null,
      role: "user",
      content: "Review this week",
      metadata: null,
      createdAt: new Date("2026-03-12T00:00:00.000Z"),
      updatedAt: new Date("2026-03-12T00:00:00.000Z"),
    };
    const summary: ConversationSummary = {
      id: "55555555-5555-4555-8555-555555555555",
      conversationId: conversation.id,
      workspaceId: conversation.workspaceId,
      summary: "Owner asked for a weekly review.",
      messageCount: 2,
      createdAt: new Date("2026-03-12T00:00:00.000Z"),
      updatedAt: new Date("2026-03-12T00:00:00.000Z"),
    };
    const memoryLink: ConversationMemoryLink = {
      id: "66666666-6666-4666-8666-666666666666",
      conversationId: conversation.id,
      messageId: message.id,
      workspaceId: conversation.workspaceId,
      memoryItemId: "77777777-7777-4777-8777-777777777777",
      createdAt: new Date("2026-03-12T00:00:00.000Z"),
      updatedAt: new Date("2026-03-12T00:00:00.000Z"),
    };

    expect(createConversationSchema.parse({
      agentId: conversation.agentId,
      title: conversation.title,
      areaId: conversation.areaId,
      projectId: conversation.projectId,
      taskId: conversation.taskId,
    })).toMatchObject({
      agentId: conversation.agentId,
      title: conversation.title,
    });

    expect(sendConversationMessageSchema.parse({
      content: message.content,
    })).toEqual({
      content: message.content,
    });

    expect(summary.summary).toContain("weekly review");
    expect(memoryLink.memoryItemId).toBe("77777777-7777-4777-8777-777777777777");
  });
});
