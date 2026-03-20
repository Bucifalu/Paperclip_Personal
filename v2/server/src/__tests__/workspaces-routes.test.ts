import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { workspaceRoutes } from "../routes/workspaces.js";

const {
  list,
  getById,
  create,
  ensureMembership,
  logActivity,
} = vi.hoisted(() => ({
  list: vi.fn(),
  getById: vi.fn(),
  create: vi.fn(),
  ensureMembership: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  companyService: () => ({
    list,
    getById,
    create,
  }),
  accessService: () => ({
    ensureMembership,
  }),
  logActivity,
}));

describe("workspace routes", () => {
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
    app.use("/api/workspaces", workspaceRoutes({} as any));
    return app;
  }

  it("lists workspaces", async () => {
    list.mockResolvedValueOnce([
      {
        id: "workspace-1",
        name: "Personal OS",
        description: "Main workspace",
        status: "active",
        issuePrefix: "POS",
        issueCounter: 12,
        budgetMonthlyCents: 0,
        spentMonthlyCents: 0,
        requireBoardApprovalForNewAgents: false,
        brandColor: null,
        createdAt: "2026-03-12T00:00:00.000Z",
        updatedAt: "2026-03-12T00:00:00.000Z",
      },
    ]);

    const res = await request(createApp()).get("/api/workspaces");

    expect(res.status).toBe(200);
    expect(list).toHaveBeenCalledOnce();
    expect(res.body).toEqual([
      expect.objectContaining({
        id: "workspace-1",
        name: "Personal OS",
        issuePrefix: "POS",
      }),
    ]);
  });

  it("creates a workspace", async () => {
    create.mockResolvedValueOnce({
      id: "workspace-1",
      name: "Personal OS",
      description: "Main workspace",
      status: "active",
      issuePrefix: "POS",
      issueCounter: 0,
      budgetMonthlyCents: 5000,
      spentMonthlyCents: 0,
      requireBoardApprovalForNewAgents: false,
      brandColor: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp())
      .post("/api/workspaces")
      .send({ name: "Personal OS", description: "Main workspace", budgetMonthlyCents: 5000 });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith({
      name: "Personal OS",
      description: "Main workspace",
      budgetMonthlyCents: 5000,
    });
    expect(ensureMembership).toHaveBeenCalledWith(
      "workspace-1",
      "user",
      "local-board",
      "owner",
      "active",
    );
    expect(logActivity).toHaveBeenCalledOnce();
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "workspace-1",
        name: "Personal OS",
      }),
    );
  });

  it("gets a workspace by id", async () => {
    getById.mockResolvedValueOnce({
      id: "workspace-1",
      name: "Personal OS",
      description: "Main workspace",
      status: "active",
      issuePrefix: "POS",
      issueCounter: 12,
      budgetMonthlyCents: 0,
      spentMonthlyCents: 0,
      requireBoardApprovalForNewAgents: false,
      brandColor: null,
      createdAt: "2026-03-12T00:00:00.000Z",
      updatedAt: "2026-03-12T00:00:00.000Z",
    });

    const res = await request(createApp()).get("/api/workspaces/workspace-1");

    expect(res.status).toBe(200);
    expect(getById).toHaveBeenCalledWith("workspace-1");
    expect(res.body).toEqual(
      expect.objectContaining({
        id: "workspace-1",
        name: "Personal OS",
      }),
    );
  });
});
