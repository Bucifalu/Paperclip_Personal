import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { projectRoutes } from "../routes/projects.js";

const projectId = "11111111-1111-4111-8111-111111111111";
const areaId = "22222222-2222-4222-8222-222222222222";

const {
  list,
  getById,
  create,
  update,
  createWorkspace,
  remove,
  listWorkspaces,
  updateWorkspace,
  removeWorkspace,
  resolveByReference,
  logActivity,
} = vi.hoisted(() => ({
  list: vi.fn(),
  getById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  createWorkspace: vi.fn(),
  remove: vi.fn(),
  listWorkspaces: vi.fn(),
  updateWorkspace: vi.fn(),
  removeWorkspace: vi.fn(),
  resolveByReference: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  projectService: () => ({
    list,
    getById,
    create,
    update,
    createWorkspace,
    remove,
    listWorkspaces,
    updateWorkspace,
    removeWorkspace,
    resolveByReference,
  }),
  logActivity,
}));

describe("project routes", () => {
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
    app.use("/api", projectRoutes({} as any));
    return app;
  }

  it("lists projects with area ids", async () => {
    list.mockResolvedValueOnce([
      {
        id: projectId,
        companyId: "workspace-1",
        areaId,
        goalId: null,
        goalIds: [],
        goals: [],
        urlKey: "client-system",
        name: "Client System",
        description: "Delivery stack",
        status: "planned",
        leadAgentId: null,
        targetDate: null,
        color: "#22c55e",
        executionWorkspacePolicy: null,
        workspaces: [],
        primaryWorkspace: null,
        archivedAt: null,
        createdAt: "2026-03-12T00:00:00.000Z",
        updatedAt: "2026-03-12T00:00:00.000Z",
      },
    ]);

    const res = await request(createApp()).get("/api/companies/workspace-1/projects");

    expect(res.status).toBe(200);
    expect(list).toHaveBeenCalledWith("workspace-1");
    expect(res.body).toEqual([
      expect.objectContaining({
        id: projectId,
        areaId,
      }),
    ]);
  });

  it("creates projects with an area id", async () => {
    create.mockResolvedValueOnce({
      id: projectId,
      companyId: "workspace-1",
      areaId,
      goalId: null,
      goalIds: [],
      goals: [],
      urlKey: "client-system",
      name: "Client System",
      description: "Delivery stack",
      status: "planned",
      leadAgentId: null,
      targetDate: null,
      color: "#22c55e",
      executionWorkspacePolicy: null,
      workspaces: [],
      primaryWorkspace: null,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .post("/api/companies/workspace-1/projects")
      .send({
        name: "Client System",
        description: "Delivery stack",
        areaId,
      });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith("workspace-1", {
      name: "Client System",
      description: "Delivery stack",
      areaId,
      status: "backlog",
    });
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: projectId,
        areaId,
      }),
    );
  });

  it("updates project area assignment", async () => {
    getById.mockResolvedValueOnce({
      id: projectId,
      companyId: "workspace-1",
      areaId: null,
      goalId: null,
      goalIds: [],
      goals: [],
      urlKey: "client-system",
      name: "Client System",
      description: "Delivery stack",
      status: "planned",
      leadAgentId: null,
      targetDate: null,
      color: "#22c55e",
      executionWorkspacePolicy: null,
      workspaces: [],
      primaryWorkspace: null,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });
    update.mockResolvedValueOnce({
      id: projectId,
      companyId: "workspace-1",
      areaId,
      goalId: null,
      goalIds: [],
      goals: [],
      urlKey: "client-system",
      name: "Client System",
      description: "Delivery stack",
      status: "planned",
      leadAgentId: null,
      targetDate: null,
      color: "#22c55e",
      executionWorkspacePolicy: null,
      workspaces: [],
      primaryWorkspace: null,
      archivedAt: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .patch(`/api/projects/${projectId}`)
      .send({ areaId });

    expect(res.status).toBe(200);
    expect(getById).toHaveBeenCalledWith(projectId);
    expect(update).toHaveBeenCalledWith(projectId, { areaId });
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: projectId,
        areaId,
      }),
    );
  });
});
