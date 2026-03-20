import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "../middleware/index.js";
import { agentChatRoutes } from "../routes/agent-chats.js";
import { createAgentChatService } from "../services/agent-chats.js";

describe("agent chats", () => {
  it("creates a direct specialist chat and allows later promotion into project work", async () => {
    const executeSpecialist = vi.fn().mockResolvedValue({
      status: "completed" as const,
      summary: "Compared three competitors and extracted the most relevant positioning gaps.",
      artifact: {
        type: "report",
        title: "Competitor comparison",
        body: "## Comparison\n- Notion: breadth\n- Coda: flexibility\n- Asana: execution clarity",
      },
      recommendedNextStep: "Turn the strongest positioning gap into a project task.",
    });
    const persistLeaderTask = vi.fn().mockResolvedValue({
      project: {
        id: "project-1",
        companyId: "company-1",
        name: "Positioning work",
        status: "in_progress",
      },
      task: {
        id: "issue-1",
        companyId: "company-1",
        projectId: "project-1",
        title: "Turn competitor comparison into a positioning brief",
        description: "Compared three competitors and extracted the most relevant positioning gaps.",
        status: "todo",
        priority: "high",
      },
      createdProject: false,
      createdTask: true,
    });

    const service = createAgentChatService({
      executeSpecialist,
      v3ProjectService: {
        persistLeaderTask,
      } as any,
    });

    const chat = await service.createChat({
      companyId: "company-1",
      userId: "user-1",
      specialist: "research",
      activeProjectId: "project-1",
    });
    const turn = await service.sendMessage(chat.id, {
      message: "Compare Notion, Coda, and Asana positioning for project management.",
    });
    const promoted = await service.promoteMessageToTask(chat.id, {
      messageId: turn.assistantMessage.id,
      title: "Turn competitor comparison into a positioning brief",
      priority: "high",
    });

    expect(executeSpecialist).toHaveBeenCalledWith(
      expect.objectContaining({
        specialist: "research",
        goal: "Compare Notion, Coda, and Asana positioning for project management.",
      }),
    );
    expect(turn.assistantMessage.content).toContain("Compared three competitors");
    expect(promoted.task.id).toBe("issue-1");
    expect(persistLeaderTask).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: "company-1",
        activeProjectId: "project-1",
      }),
    );
  });

  it("exposes the direct specialist path through the agent chat route", async () => {
    const createChat = vi.fn().mockResolvedValue({
      id: "chat-1",
      companyId: "company-1",
      userId: "user-1",
      specialist: "research",
      activeProjectId: "project-1",
      createdAt: "2026-03-14T00:00:00.000Z",
      updatedAt: "2026-03-14T00:00:00.000Z",
      messages: [],
    });
    const sendMessage = vi.fn().mockResolvedValue({
      chat: {
        id: "chat-1",
        companyId: "company-1",
        userId: "user-1",
        specialist: "research",
        activeProjectId: "project-1",
      },
      userMessage: {
        id: "msg-user-1",
        role: "user",
        content: "Compare Notion, Coda, and Asana positioning.",
      },
      assistantMessage: {
        id: "msg-assistant-1",
        role: "assistant",
        content: "Compared three competitors and extracted the most relevant positioning gaps.",
      },
    });

    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      (req as any).actor = {
        type: "board",
        userId: "user-1",
        companyIds: ["company-1"],
        source: "session",
        isInstanceAdmin: false,
      };
      next();
    });
    app.use(
      "/api",
      agentChatRoutes(undefined as never, {
        service: {
          createChat,
          sendMessage,
        } as any,
        logActivityFn: vi.fn().mockResolvedValue(undefined),
      }),
    );
    app.use(errorHandler);

    const created = await request(app).post("/api/agent-chats").send({
      companyId: "company-1",
      specialist: "research",
      activeProjectId: "project-1",
    });
    const replied = await request(app).post("/api/agent-chats/chat-1/messages").send({
      message: "Compare Notion, Coda, and Asana positioning.",
    });

    expect(created.status).toBe(201);
    expect(replied.status).toBe(200);
    expect(createChat).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: "company-1",
        userId: "user-1",
        specialist: "research",
      }),
    );
    expect(sendMessage).toHaveBeenCalledWith("chat-1", {
      message: "Compare Notion, Coda, and Asana positioning.",
    });
  });
});
