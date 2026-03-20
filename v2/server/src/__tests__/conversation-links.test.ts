import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { conversationRoutes } from "../routes/conversations.js";

const {
  getById,
  createLink,
  createTask,
  createMemoryItem,
  logActivity,
  wakeupConversation,
} = vi.hoisted(() => ({
  getById: vi.fn(),
  createLink: vi.fn(),
  createTask: vi.fn(),
  createMemoryItem: vi.fn(),
  logActivity: vi.fn(),
  wakeupConversation: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  conversationService: () => ({
    getById,
    createLink,
  }),
  issueService: () => ({
    create: createTask,
  }),
  memoryService: () => ({
    create: createMemoryItem,
  }),
  heartbeatService: () => ({
    wakeupConversation,
  }),
  logActivity,
}));

describe("conversation links routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function createApp() {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      (req as any).actor = {
        type: "board",
        userId: "local-board",
        source: "local_implicit",
        isInstanceAdmin: true,
        companyIds: ["workspace-1"],
      };
      next();
    });
    app.use("/api", conversationRoutes({} as any));
    return app;
  }

  it("creates a task from a conversation message and persists the link", async () => {
    getById.mockResolvedValueOnce({
      id: "conversation-1",
      workspaceId: "workspace-1",
      agentId: "agent-1",
      title: "Planner chat",
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
      messages: [
        {
          id: "message-1",
          conversationId: "conversation-1",
          workspaceId: "workspace-1",
          agentId: "agent-1",
          runId: null,
          role: "user",
          content: "Create a follow-up task for the weekly review checklist",
          metadata: null,
          createdAt: "2026-03-12T00:00:00.000Z",
          updatedAt: "2026-03-12T00:00:00.000Z",
        },
      ],
    });
    createTask.mockResolvedValueOnce({
      id: "task-1",
      companyId: "workspace-1",
      title: "Create a follow-up task for the weekly review checklist",
      description: "Created from chat",
      status: "backlog",
      priority: "medium",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    createLink.mockResolvedValueOnce({
      id: "link-1",
      conversationId: "conversation-1",
      messageId: "message-1",
      workspaceId: "workspace-1",
      linkType: "task",
      taskId: "task-1",
      memoryItemId: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp()).post("/api/conversations/conversation-1/messages/message-1/task");

    expect(res.status).toBe(201);
    expect(createTask).toHaveBeenCalledWith(
      "workspace-1",
      expect.objectContaining({
        title: "Create a follow-up task for the weekly review checklist",
        createdByUserId: "local-board",
      }),
    );
    expect(createLink).toHaveBeenCalledWith("conversation-1", "message-1", {
      linkType: "task",
      taskId: "task-1",
    });
    expect(logActivity).toHaveBeenCalledWith(
      {},
      expect.objectContaining({
        action: "conversation.task_linked",
        entityType: "conversation",
        entityId: "conversation-1",
      }),
    );
    expect(res.body).toEqual({
      task: expect.objectContaining({ id: "task-1" }),
      link: expect.objectContaining({ id: "link-1", taskId: "task-1" }),
    });
  });

  it("creates a memory item from a conversation message and persists the link", async () => {
    getById.mockResolvedValueOnce({
      id: "conversation-1",
      workspaceId: "workspace-1",
      agentId: "agent-1",
      title: "Planner chat",
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
      messages: [
        {
          id: "message-1",
          conversationId: "conversation-1",
          workspaceId: "workspace-1",
          agentId: "agent-1",
          runId: null,
          role: "user",
          content: "Remember that the weekly review should include budget checks",
          metadata: null,
          createdAt: "2026-03-12T00:00:00.000Z",
          updatedAt: "2026-03-12T00:00:00.000Z",
        },
      ],
    });
    createMemoryItem.mockResolvedValueOnce({
      id: "memory-1",
      workspaceId: "workspace-1",
      title: "Remember that the weekly review should include budget checks",
      content: "Remember that the weekly review should include budget checks",
      createdAt: "2026-03-12T00:00:00.000Z",
    });
    createLink.mockResolvedValueOnce({
      id: "link-2",
      conversationId: "conversation-1",
      messageId: "message-1",
      workspaceId: "workspace-1",
      linkType: "memory",
      taskId: null,
      memoryItemId: "memory-1",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp()).post("/api/conversations/conversation-1/messages/message-1/memory");

    expect(res.status).toBe(201);
    expect(createMemoryItem).toHaveBeenCalledWith(
      "workspace-1",
      expect.objectContaining({
        title: "Remember that the weekly review should include budget checks",
        content: "Remember that the weekly review should include budget checks",
      }),
    );
    expect(createLink).toHaveBeenCalledWith("conversation-1", "message-1", {
      linkType: "memory",
      memoryItemId: "memory-1",
    });
    expect(logActivity).toHaveBeenCalledWith(
      {},
      expect.objectContaining({
        action: "conversation.memory_linked",
        entityType: "conversation",
        entityId: "conversation-1",
      }),
    );
    expect(res.body).toEqual({
      memory: expect.objectContaining({ id: "memory-1" }),
      link: expect.objectContaining({ id: "link-2", memoryItemId: "memory-1" }),
    });
  });
});
