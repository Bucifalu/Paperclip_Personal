import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "../middleware/index.js";
import { v3ProjectRoutes } from "../routes/v3-projects.js";
import { createV3ProjectService } from "../services/v3-projects.js";

function createTaskDecision(input?: {
  mode?: "create" | "update";
  taskRef?: string;
  title?: string;
  description?: string;
  priority?: "low" | "medium" | "high";
}) {
  return {
    action: "create_or_update_task" as const,
    user_response: "I turned that into durable project work linked to the active project.",
    reasoning: "This request should persist as project work instead of staying only in chat.",
    requires_review: false as const,
    effects: {
      task: {
        mode: input?.mode ?? "create",
        project_ref: "active",
        title: input?.title ?? "Define Leader output schema",
        description: input?.description ?? "Add a strict structured output contract for Leader decisions.",
        priority: input?.priority ?? "high",
        ...(input?.taskRef ? { task_ref: input.taskRef } : {}),
      },
    },
  };
}

describe("createV3ProjectService", () => {
  it("creates project-scoped task state from leader actions when no active project exists", async () => {
    const projects = {
      getById: vi.fn().mockResolvedValue(null),
      resolveByReference: vi.fn().mockResolvedValue({ project: null, ambiguous: false }),
      create: vi.fn().mockResolvedValue({
        id: "project-1",
        companyId: "company-1",
        name: "Define Leader output schema",
        status: "in_progress",
      }),
    };
    const issues = {
      getById: vi.fn(),
      create: vi.fn().mockResolvedValue({
        id: "issue-1",
        companyId: "company-1",
        projectId: "project-1",
        title: "Define Leader output schema",
        description: "Add a strict structured output contract for Leader decisions.",
        status: "todo",
        priority: "high",
      }),
      update: vi.fn(),
    };

    const service = createV3ProjectService({ projects, issues });
    const result = await service.persistLeaderTask({
      companyId: "company-1",
      userId: "user-1",
      decision: createTaskDecision(),
    });

    expect(projects.create).toHaveBeenCalledWith(
      "company-1",
      expect.objectContaining({
        name: "Define Leader output schema",
        status: "in_progress",
      }),
    );
    expect(issues.create).toHaveBeenCalledWith(
      "company-1",
      expect.objectContaining({
        projectId: "project-1",
        title: "Define Leader output schema",
        status: "todo",
        priority: "high",
      }),
    );
    expect(result.createdProject).toBe(true);
    expect(result.createdTask).toBe(true);
  });

  it("updates existing project-scoped task state when the leader action targets an existing task", async () => {
    const projects = {
      getById: vi.fn().mockResolvedValue({
        id: "project-1",
        companyId: "company-1",
        name: "Paperclip V3",
        status: "in_progress",
      }),
      resolveByReference: vi.fn(),
      create: vi.fn(),
    };
    const issues = {
      getById: vi.fn().mockResolvedValue({
        id: "issue-1",
        companyId: "company-1",
        projectId: "project-1",
        title: "Old title",
        description: "Old description",
        status: "todo",
        priority: "medium",
      }),
      create: vi.fn(),
      update: vi.fn().mockResolvedValue({
        id: "issue-1",
        companyId: "company-1",
        projectId: "project-1",
        title: "Define Leader output schema",
        description: "Refresh the existing task with V3-scoped contract work.",
        status: "todo",
        priority: "high",
      }),
    };

    const service = createV3ProjectService({ projects, issues });
    const result = await service.persistLeaderTask({
      companyId: "company-1",
      userId: "user-1",
      activeProjectId: "project-1",
      decision: createTaskDecision({
        mode: "update",
        taskRef: "issue-1",
        description: "Refresh the existing task with V3-scoped contract work.",
      }),
    });

    expect(issues.update).toHaveBeenCalledWith(
      "issue-1",
      expect.objectContaining({
        projectId: "project-1",
        title: "Define Leader output schema",
        description: "Refresh the existing task with V3-scoped contract work.",
        priority: "high",
      }),
    );
    expect(result.createdProject).toBe(false);
    expect(result.createdTask).toBe(false);
  });
});

describe("v3ProjectRoutes", () => {
  it("persists create_or_update_task decisions through the V3 project route", async () => {
    const persistLeaderTask = vi.fn().mockResolvedValue({
      project: {
        id: "project-1",
        companyId: "company-1",
        name: "Define Leader output schema",
        status: "in_progress",
      },
      task: {
        id: "issue-1",
        companyId: "company-1",
        projectId: "project-1",
        title: "Define Leader output schema",
        status: "todo",
        priority: "high",
      },
      createdProject: true,
      createdTask: true,
    });
    const logActivityFn = vi.fn().mockResolvedValue(undefined);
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
      v3ProjectRoutes(undefined as never, {
        service: {
          persistLeaderTask,
        } as any,
        logActivityFn,
      }),
    );
    app.use(errorHandler);

    const res = await request(app).post("/api/v3/projects/leader-task").send({
      companyId: "company-1",
      decision: createTaskDecision(),
    });

    expect(res.status).toBe(200);
    expect(persistLeaderTask).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: "company-1",
        userId: "user-1",
      }),
    );
    expect(logActivityFn).toHaveBeenCalledTimes(1);
  });
});
