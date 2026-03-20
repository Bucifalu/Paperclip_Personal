import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { conversationRoutes } from "../routes/conversations.js";

const { getById, addMessage, refreshSummary, wakeupConversation } = vi.hoisted(() => ({
  getById: vi.fn(),
  addMessage: vi.fn(),
  refreshSummary: vi.fn(),
  wakeupConversation: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  conversationService: () => ({
    getById,
    addMessage,
    refreshSummary,
  }),
  heartbeatService: () => ({
    wakeupConversation,
  }),
  issueService: () => ({
    create: vi.fn(),
  }),
  memoryService: () => ({
    create: vi.fn(),
  }),
  logActivity: vi.fn(),
}));

describe("conversation message routes", () => {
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

  it("sends a user message, persists an agent reply, and links run metadata", async () => {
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
    addMessage
      .mockResolvedValueOnce({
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
      })
      .mockResolvedValueOnce({
        id: "message-2",
        conversationId: "conversation-1",
        workspaceId: "workspace-1",
        agentId: "11111111-1111-4111-8111-111111111111",
        runId: "run-1",
        role: "agent",
        content: "Queued for agent response.",
        metadata: { status: "queued" },
        createdAt: "2026-03-12T00:00:01.000Z",
        updatedAt: "2026-03-12T00:00:01.000Z",
      });
    wakeupConversation.mockResolvedValueOnce({
      id: "run-1",
      status: "queued",
    });
    refreshSummary.mockResolvedValueOnce({
      id: "summary-1",
      conversationId: "conversation-1",
    });

    const res = await request(createApp())
      .post("/api/conversations/conversation-1/messages")
      .send({ content: "Review this week" });

    expect(res.status).toBe(201);
    expect(addMessage).toHaveBeenNthCalledWith(
      1,
      "conversation-1",
      expect.objectContaining({
        role: "user",
        content: "Review this week",
      }),
    );
    expect(wakeupConversation).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "conversation-1",
        workspaceId: "workspace-1",
        agentId: "11111111-1111-4111-8111-111111111111",
      }),
      "message-1",
      {
        actorType: "user",
        actorId: "local-board",
      },
    );
    expect(addMessage).toHaveBeenNthCalledWith(
      2,
      "conversation-1",
      expect.objectContaining({
        role: "agent",
        content: "Queued for agent response.",
        runId: "run-1",
        metadata: { status: "queued" },
      }),
    );
    expect(refreshSummary).toHaveBeenCalledWith("conversation-1");
    expect(res.body).toEqual({
      userMessage: expect.objectContaining({
        id: "message-1",
        role: "user",
      }),
      reply: expect.objectContaining({
        id: "message-2",
        runId: "run-1",
      }),
      runId: "run-1",
    });
  });
});
