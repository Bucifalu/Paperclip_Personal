import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { conversationRoutes } from "../routes/conversations.js";

const { list, create, getById, update, logActivity, wakeupConversation, createTask, createMemoryItem, createLink } = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  getById: vi.fn(),
  update: vi.fn(),
  logActivity: vi.fn(),
  wakeupConversation: vi.fn(),
  createTask: vi.fn(),
  createMemoryItem: vi.fn(),
  createLink: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  conversationService: () => ({
    list,
    create,
    getById,
    update,
  }),
  heartbeatService: () => ({
    wakeupConversation,
  }),
  issueService: () => ({
    create: createTask,
  }),
  memoryService: () => ({
    create: createMemoryItem,
  }),
  logActivity,
}));

describe("conversation routes", () => {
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

  it("creates and lists conversations for a workspace", async () => {
    create.mockResolvedValueOnce({
      id: "conversation-1",
      workspaceId: "workspace-1",
      agentId: "11111111-1111-4111-8111-111111111111",
      areaId: null,
      projectId: null,
      taskId: null,
      title: "Planner chat",
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    list.mockResolvedValueOnce([
      {
        id: "conversation-1",
        workspaceId: "workspace-1",
        agentId: "11111111-1111-4111-8111-111111111111",
        areaId: null,
        projectId: null,
        taskId: null,
        title: "Planner chat",
        isPinned: false,
        isArchived: false,
        archivedAt: null,
        createdAt: "2026-03-12T00:00:00.000Z",
        updatedAt: "2026-03-12T00:00:00.000Z",
      },
    ]);

    const createRes = await request(createApp())
      .post("/api/workspaces/workspace-1/conversations")
      .send({
        agentId: "11111111-1111-4111-8111-111111111111",
        title: "Planner chat",
      });

    expect(createRes.status).toBe(201);
    expect(create).toHaveBeenCalledWith("workspace-1", {
      agentId: "11111111-1111-4111-8111-111111111111",
      title: "Planner chat",
    });
    expect(logActivity).toHaveBeenCalledWith(
      {},
      expect.objectContaining({
        companyId: "workspace-1",
        action: "conversation.created",
        entityType: "conversation",
        entityId: "conversation-1",
      }),
    );

    const listRes = await request(createApp()).get("/api/workspaces/workspace-1/conversations");

    expect(listRes.status).toBe(200);
    expect(list).toHaveBeenCalledWith("workspace-1", {
      q: undefined,
      includeArchived: false,
    });
    expect(listRes.body).toEqual([
      expect.objectContaining({
        id: "conversation-1",
        title: "Planner chat",
      }),
    ]);
  });

  it("gets a conversation with messages", async () => {
    getById.mockResolvedValueOnce({
      id: "conversation-1",
      workspaceId: "workspace-1",
      agentId: "11111111-1111-4111-8111-111111111111",
      areaId: null,
      projectId: null,
      taskId: null,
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
          agentId: "11111111-1111-4111-8111-111111111111",
          runId: null,
          role: "user",
          content: "Review this week",
          metadata: null,
          createdAt: "2026-03-12T00:00:00.000Z",
          updatedAt: "2026-03-12T00:00:00.000Z",
        },
      ],
    });

    const res = await request(createApp()).get("/api/conversations/conversation-1");

    expect(res.status).toBe(200);
    expect(getById).toHaveBeenCalledWith("conversation-1");
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "conversation-1",
        messages: [
          expect.objectContaining({
            id: "message-1",
            content: "Review this week",
          }),
        ],
      }),
    );
  });

  it("renames, pins, and archives a conversation", async () => {
    getById.mockResolvedValueOnce({
      id: "conversation-1",
      workspaceId: "workspace-1",
      agentId: "11111111-1111-4111-8111-111111111111",
      areaId: null,
      projectId: null,
      taskId: null,
      title: "Planner chat",
      isPinned: false,
      isArchived: false,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    update.mockResolvedValueOnce({
      id: "conversation-1",
      workspaceId: "workspace-1",
      agentId: "11111111-1111-4111-8111-111111111111",
      areaId: null,
      projectId: null,
      taskId: null,
      title: "Weekly review chat",
      isPinned: true,
      isArchived: true,
      archivedAt: "2026-03-12T01:00:00.000Z",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T01:00:00.000Z",
    });

    const res = await request(createApp())
      .patch("/api/conversations/conversation-1")
      .send({
        title: "Weekly review chat",
        isPinned: true,
        isArchived: true,
      });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      "conversation-1",
      expect.objectContaining({
        title: "Weekly review chat",
        isPinned: true,
        isArchived: true,
      }),
    );
    expect(logActivity).toHaveBeenCalledTimes(3);
    expect(logActivity).toHaveBeenNthCalledWith(
      1,
      {},
      expect.objectContaining({ action: "conversation.renamed", entityId: "conversation-1" }),
    );
    expect(logActivity).toHaveBeenNthCalledWith(
      2,
      {},
      expect.objectContaining({ action: "conversation.pinned", entityId: "conversation-1" }),
    );
    expect(logActivity).toHaveBeenNthCalledWith(
      3,
      {},
      expect.objectContaining({ action: "conversation.archived", entityId: "conversation-1" }),
    );
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "conversation-1",
        isPinned: true,
        isArchived: true,
      }),
    );
  });
});
