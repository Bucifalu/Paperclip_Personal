import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { gateRoutes } from "../routes/gates.js";
import { errorHandler } from "../middleware/index.js";

const { list, getById, create, approve, reject, logActivity } = vi.hoisted(() => ({
  list: vi.fn(),
  getById: vi.fn(),
  create: vi.fn(),
  approve: vi.fn(),
  reject: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  gateService: () => ({
    list,
    getById,
    create,
    approve,
    reject,
  }),
  logActivity,
}));

function createApp() {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => {
    (req as any).actor = {
      type: "board",
      userId: "user-1",
      source: "session",
      isInstanceAdmin: true,
      companyIds: ["workspace-1"],
    };
    next();
  });
  app.use("/api", gateRoutes({} as any));
  app.use(errorHandler);
  return app;
}

describe("gate routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a gate request", async () => {
    create.mockResolvedValueOnce({
      id: "gate-1",
      workspaceId: "workspace-1",
      type: "send_email",
      status: "pending",
      payload: { to: "owner@example.com" },
    });

    const res = await request(createApp())
      .post("/api/workspaces/workspace-1/gates")
      .send({
        type: "send_email",
        payload: { to: "owner@example.com" },
      });

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith("workspace-1", {
      type: "send_email",
      payload: { to: "owner@example.com" },
      requestedByAgentId: null,
      requestedByUserId: "user-1",
      status: "pending",
      decisionNote: null,
      decidedByUserId: null,
      decidedAt: null,
      updatedAt: expect.any(Date),
    });
  });

  it("approves a gate", async () => {
    approve.mockResolvedValueOnce({
      gate: {
        id: "gate-1",
        workspaceId: "workspace-1",
        type: "send_email",
        status: "approved",
      },
      applied: true,
    });

    const res = await request(createApp()).post("/api/gates/gate-1/approve").send({});

    expect(res.status).toBe(200);
    expect(approve).toHaveBeenCalledWith("gate-1", "board", undefined);
  });

  it("rejects a gate", async () => {
    reject.mockResolvedValueOnce({
      gate: {
        id: "gate-1",
        workspaceId: "workspace-1",
        type: "send_email",
        status: "rejected",
      },
      applied: true,
    });

    const res = await request(createApp()).post("/api/gates/gate-1/reject").send({});

    expect(res.status).toBe(200);
    expect(reject).toHaveBeenCalledWith("gate-1", "board", undefined);
  });

  it("rejects invalid gate types", async () => {
    const res = await request(createApp())
      .post("/api/workspaces/workspace-1/gates")
      .send({
        type: "invalid_type",
        payload: { value: 1 },
      });

    expect(res.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
});
