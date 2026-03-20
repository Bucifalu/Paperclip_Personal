import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { areaRoutes } from "../routes/areas.js";

const {
  list,
  getById,
  create,
  update,
  logActivity,
} = vi.hoisted(() => ({
  list: vi.fn(),
  getById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  areaService: () => ({
    list,
    getById,
    create,
    update,
  }),
  logActivity,
}));

describe("area routes", () => {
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
    app.use("/api", areaRoutes({} as any));
    return app;
  }

  it("lists areas for a workspace", async () => {
    list.mockResolvedValueOnce([
      {
        id: "area-1",
        workspaceId: "workspace-1",
        name: "Health",
        description: "Fitness and sleep",
        color: "#22c55e",
        status: "active",
        createdAt: "2026-03-12T00:00:00.000Z",
        updatedAt: "2026-03-12T00:00:00.000Z",
      },
    ]);

    const res = await request(createApp()).get("/api/workspaces/workspace-1/areas");

    expect(res.status).toBe(200);
    expect(list).toHaveBeenCalledWith("workspace-1");
    expect(res.body).toEqual([
      expect.objectContaining({
        id: "area-1",
        name: "Health",
      }),
    ]);
  });

  it("creates an area for a workspace", async () => {
    create.mockResolvedValueOnce({
      id: "area-1",
      workspaceId: "workspace-1",
      name: "Health",
      description: "Fitness and sleep",
      color: "#22c55e",
      status: "active",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .post("/api/workspaces/workspace-1/areas")
      .send({ name: "Health", description: "Fitness and sleep", color: "#22c55e" });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith("workspace-1", {
      name: "Health",
      description: "Fitness and sleep",
      color: "#22c55e",
      status: "active",
    });
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "area-1",
        workspaceId: "workspace-1",
      }),
    );
  });

  it("updates an area", async () => {
    getById.mockResolvedValueOnce({
      id: "area-1",
      workspaceId: "workspace-1",
      name: "Health",
      description: "Fitness and sleep",
      color: "#22c55e",
      status: "active",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    update.mockResolvedValueOnce({
      id: "area-1",
      workspaceId: "workspace-1",
      name: "Health",
      description: "Training, sleep, nutrition",
      color: "#22c55e",
      status: "active",
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .patch("/api/areas/area-1")
      .send({ description: "Training, sleep, nutrition" });

    expect(res.status).toBe(200);
    expect(getById).toHaveBeenCalledWith("area-1");
    expect(update).toHaveBeenCalledWith("area-1", {
      description: "Training, sleep, nutrition",
    });
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "area-1",
        description: "Training, sleep, nutrition",
      }),
    );
  });
});
