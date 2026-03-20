import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { routineRoutes } from "../routes/routines.js";

const {
  list,
  create,
  listInstances,
  getInstanceById,
  updateInstance,
  logActivity,
} = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  listInstances: vi.fn(),
  getInstanceById: vi.fn(),
  updateInstance: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  routineService: () => ({
    list,
    create,
    listInstances,
    getInstanceById,
    updateInstance,
  }),
  logActivity,
}));

describe("routine routes", () => {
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
    app.use("/api", routineRoutes({} as any));
    return app;
  }

  it("lists routines for a workspace", async () => {
    list.mockResolvedValueOnce([
      {
        id: "routine-1",
        workspaceId: "workspace-1",
        areaId: null,
        taskId: null,
        name: "Daily review",
        description: null,
        recurrence: { frequency: "daily" },
        enabled: true,
        createdAt: "2026-03-13T00:00:00.000Z",
        updatedAt: "2026-03-13T00:00:00.000Z",
      },
    ]);

    const res = await request(createApp()).get("/api/workspaces/workspace-1/routines");

    expect(res.status).toBe(200);
    expect(list).toHaveBeenCalledWith("workspace-1");
    expect(res.body).toEqual([
      expect.objectContaining({
        id: "routine-1",
        name: "Daily review",
      }),
    ]);
  });

  it("creates a routine", async () => {
    create.mockResolvedValueOnce({
      id: "routine-1",
      workspaceId: "workspace-1",
      areaId: null,
      taskId: null,
      name: "Daily review",
      description: "Check priorities",
      recurrence: { frequency: "daily", interval: 1 },
      enabled: true,
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T00:00:00.000Z",
    });

    const res = await request(createApp())
      .post("/api/workspaces/workspace-1/routines")
      .send({
        name: "Daily review",
        description: "Check priorities",
        recurrence: { frequency: "daily", interval: 1 },
        enabled: true,
      });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith("workspace-1", {
      name: "Daily review",
      description: "Check priorities",
      recurrence: { frequency: "daily", interval: 1 },
      enabled: true,
    });
    expect(logActivity).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        companyId: "workspace-1",
        action: "routine.created",
        entityType: "routine",
        entityId: "routine-1",
      }),
    );
  });

  it("generates or fetches routine instances for a day", async () => {
    listInstances.mockResolvedValueOnce([
      {
        id: "instance-1",
        routineId: "routine-1",
        workspaceId: "workspace-1",
        areaId: null,
        taskId: null,
        date: "2026-03-13",
        status: "pending",
        completedAt: null,
        createdAt: "2026-03-13T00:00:00.000Z",
        updatedAt: "2026-03-13T00:00:00.000Z",
      },
    ]);

    const res = await request(createApp()).get("/api/workspaces/workspace-1/routines/instances?date=2026-03-13");

    expect(res.status).toBe(200);
    expect(listInstances).toHaveBeenCalledWith("workspace-1", "2026-03-13");
    expect(res.body).toEqual([
      expect.objectContaining({
        id: "instance-1",
        status: "pending",
      }),
    ]);
  });

  it("marks a routine instance done", async () => {
    getInstanceById.mockResolvedValueOnce({
      id: "instance-1",
      routineId: "routine-1",
      workspaceId: "workspace-1",
      areaId: null,
      taskId: null,
      date: "2026-03-13",
      status: "pending",
      completedAt: null,
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T00:00:00.000Z",
    });
    updateInstance.mockResolvedValueOnce({
      id: "instance-1",
      routineId: "routine-1",
      workspaceId: "workspace-1",
      areaId: null,
      taskId: null,
      date: "2026-03-13",
      status: "done",
      completedAt: "2026-03-13T08:00:00.000Z",
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T08:00:00.000Z",
    });

    const res = await request(createApp())
      .patch("/api/routine-instances/instance-1")
      .send({ status: "done", completedAt: "2026-03-13T08:00:00.000Z" });

    expect(res.status).toBe(200);
    expect(getInstanceById).toHaveBeenCalledWith("instance-1");
    expect(updateInstance).toHaveBeenCalledWith("instance-1", {
      status: "done",
      completedAt: "2026-03-13T08:00:00.000Z",
    });
    expect(logActivity).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        companyId: "workspace-1",
        action: "routine_instance.updated",
        entityType: "routine_instance",
        entityId: "instance-1",
      }),
    );
  });
});
