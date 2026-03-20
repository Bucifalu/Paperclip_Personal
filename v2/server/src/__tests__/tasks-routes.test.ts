import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { taskRoutes } from "../routes/tasks.js";

const {
  list,
  getById,
  create,
  update,
  pauseIssueExecution,
  canUser,
  hasPermission,
  logActivity,
} = vi.hoisted(() => ({
  list: vi.fn(),
  getById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  pauseIssueExecution: vi.fn(),
  canUser: vi.fn(),
  hasPermission: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  issueService: () => ({
    list,
    getById,
    create,
    update,
  }),
  heartbeatService: () => ({
    pauseIssueExecution,
  }),
  accessService: () => ({
    canUser,
    hasPermission,
  }),
  agentService: () => ({
    getById: vi.fn(),
  }),
  logActivity,
}));

describe("task routes", () => {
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
    app.use("/api", taskRoutes({} as any));
    return app;
  }

  it("lists tasks for a workspace", async () => {
    list.mockResolvedValueOnce([
      {
        id: "task-1",
        companyId: "workspace-1",
        title: "Weekly review",
        status: "todo",
        priority: "medium",
        taskType: "admin",
        dueAt: "2026-03-15T09:00:00.000Z",
        scheduledFor: null,
        energy: 2,
        focusScore: 3,
        createdAt: "2026-03-12T00:00:00.000Z",
        updatedAt: "2026-03-12T00:00:00.000Z",
      },
    ]);

    const res = await request(createApp()).get("/api/workspaces/workspace-1/tasks");

    expect(res.status).toBe(200);
    expect(list).toHaveBeenCalledWith("workspace-1", {
      status: undefined,
      assigneeAgentId: undefined,
      assigneeUserId: undefined,
      touchedByUserId: undefined,
      unreadForUserId: undefined,
      projectId: undefined,
      parentId: undefined,
      labelId: undefined,
      q: undefined,
    });
    expect(res.body).toEqual([
      expect.objectContaining({
        id: "task-1",
        title: "Weekly review",
        taskType: "admin",
      }),
    ]);
  });

  it("creates a task for a workspace", async () => {
    create.mockResolvedValueOnce({
      id: "task-1",
      companyId: "workspace-1",
      title: "Weekly review",
      description: "Review projects and next actions",
      status: "todo",
      priority: "medium",
      taskType: "admin",
      dueAt: "2026-03-15T09:00:00.000Z",
      scheduledFor: null,
      energy: 2,
      focusScore: 3,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .post("/api/workspaces/workspace-1/tasks")
      .send({
        title: "Weekly review",
        description: "Review projects and next actions",
        taskType: "admin",
        dueAt: "2026-03-15T09:00:00.000Z",
        energy: 2,
        focusScore: 3,
      });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith(
      "workspace-1",
      expect.objectContaining({
        title: "Weekly review",
        description: "Review projects and next actions",
        taskType: "admin",
        dueAt: expect.any(Date),
        energy: 2,
        focusScore: 3,
        createdByAgentId: null,
        createdByUserId: "local-board",
      }),
    );
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "task-1",
        title: "Weekly review",
      }),
    );
  });

  it("updates a task", async () => {
    getById.mockResolvedValueOnce({
      id: "task-1",
      companyId: "workspace-1",
      title: "Weekly review",
      status: "todo",
      priority: "medium",
      assigneeAgentId: null,
      assigneeUserId: null,
      createdByUserId: "local-board",
      dueAt: "2026-03-15T09:00:00.000Z",
      scheduledFor: null,
      energy: 2,
      focusScore: 3,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    update.mockResolvedValueOnce({
      id: "task-1",
      companyId: "workspace-1",
      title: "Weekly review",
      status: "todo",
      priority: "medium",
      assigneeAgentId: null,
      assigneeUserId: null,
      dueAt: "2026-03-16T09:00:00.000Z",
      scheduledFor: null,
      energy: 1,
      focusScore: 4,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .patch("/api/tasks/task-1")
      .send({
        dueAt: "2026-03-16T09:00:00.000Z",
        energy: 1,
        focusScore: 4,
      });

    expect(res.status).toBe(200);
    expect(getById).toHaveBeenCalledWith("task-1");
    expect(update).toHaveBeenCalledWith(
      "task-1",
      expect.objectContaining({
        dueAt: expect.any(Date),
        energy: 1,
        focusScore: 4,
      }),
    );
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "task-1",
        focusScore: 4,
      }),
    );
  });

  it("pauses a task and cancels active execution", async () => {
    getById.mockResolvedValueOnce({
      id: "task-1",
      companyId: "workspace-1",
      title: "Weekly review",
      status: "in_progress",
      priority: "medium",
      assigneeAgentId: "agent-1",
      assigneeUserId: null,
      createdByUserId: "local-board",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    update.mockResolvedValueOnce({
      id: "task-1",
      companyId: "workspace-1",
      title: "Weekly review",
      status: "paused",
      priority: "medium",
      assigneeAgentId: "agent-1",
      assigneeUserId: null,
      pauseReason: "Owner paused it",
      pausedPreviousStatus: "in_progress",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .patch("/api/tasks/task-1")
      .send({
        status: "paused",
        pauseReason: "Owner paused it",
      });

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      "task-1",
      expect.objectContaining({
        status: "paused",
        pauseReason: "Owner paused it",
        pausedPreviousStatus: "in_progress",
        pausedByUserId: "local-board",
        pausedByAgentId: null,
        pausedAt: expect.any(Date),
      }),
    );
    expect(pauseIssueExecution).toHaveBeenCalledWith("task-1");
    expect(logActivity).toHaveBeenCalledOnce();
  });
});
