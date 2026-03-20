import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { todayRoutes } from "../routes/today.js";

const {
  getToday,
  upsertNote,
  createFocusItem,
  getFocusItemById,
  updateFocusItem,
  deleteFocusItem,
  logActivity,
} = vi.hoisted(() => ({
  getToday: vi.fn(),
  upsertNote: vi.fn(),
  createFocusItem: vi.fn(),
  getFocusItemById: vi.fn(),
  updateFocusItem: vi.fn(),
  deleteFocusItem: vi.fn(),
  logActivity: vi.fn(),
}));

vi.mock("../services/index.js", () => ({
  todayService: () => ({
    getToday,
    upsertNote,
    createFocusItem,
    getFocusItemById,
    updateFocusItem,
    deleteFocusItem,
  }),
  logActivity,
}));

describe("today routes", () => {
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
    app.use("/api", todayRoutes({} as any));
    return app;
  }

  it("gets a Today payload for a workspace and date", async () => {
    getToday.mockResolvedValueOnce({
      date: "2026-03-13",
      note: null,
      focusItems: [],
      tasks: [],
      agentInbox: [],
      recentChats: [],
      pendingGates: [],
      dueRoutines: [],
    });

    const res = await request(createApp()).get("/api/workspaces/workspace-1/today?date=2026-03-13");

    expect(res.status).toBe(200);
    expect(getToday).toHaveBeenCalledWith("workspace-1", "2026-03-13");
    expect(res.body).toEqual(
      expect.objectContaining({
        date: "2026-03-13",
        focusItems: [],
      }),
    );
  });

  it("creates or updates the daily note", async () => {
    upsertNote.mockResolvedValueOnce({
      id: "note-1",
      workspaceId: "workspace-1",
      date: "2026-03-13",
      body: "# Notes",
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T00:00:00.000Z",
    });

    const res = await request(createApp())
      .put("/api/workspaces/workspace-1/today/note")
      .send({ date: "2026-03-13", body: "# Notes" });

    expect(res.status).toBe(200);
    expect(upsertNote).toHaveBeenCalledWith("workspace-1", {
      date: "2026-03-13",
      body: "# Notes",
    });
    expect(logActivity).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        companyId: "workspace-1",
        action: "today.note.updated",
        entityType: "daily_note",
        entityId: "note-1",
      }),
    );
  });

  it("adds a focus item", async () => {
    createFocusItem.mockResolvedValueOnce({
      id: "focus-1",
      workspaceId: "workspace-1",
      date: "2026-03-13",
      title: "Ship the API",
      notes: null,
      areaId: null,
      taskId: null,
      position: 0,
      completedAt: null,
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T00:00:00.000Z",
    });

    const res = await request(createApp())
      .post("/api/workspaces/workspace-1/today/focus")
      .send({ date: "2026-03-13", title: "Ship the API", position: 0 });

    expect(res.status).toBe(201);
    expect(createFocusItem).toHaveBeenCalledWith("workspace-1", {
      date: "2026-03-13",
      title: "Ship the API",
      position: 0,
    });
    expect(logActivity).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        companyId: "workspace-1",
        action: "today.focus.created",
        entityType: "today_focus_item",
        entityId: "focus-1",
      }),
    );
  });

  it("updates a focus item", async () => {
    getFocusItemById.mockResolvedValueOnce({
      id: "focus-1",
      workspaceId: "workspace-1",
      date: "2026-03-13",
      title: "Ship the API",
      notes: null,
      areaId: null,
      taskId: null,
      position: 0,
      completedAt: null,
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T00:00:00.000Z",
    });
    updateFocusItem.mockResolvedValueOnce({
      id: "focus-1",
      workspaceId: "workspace-1",
      date: "2026-03-13",
      title: "Ship the API",
      notes: "Done",
      areaId: null,
      taskId: null,
      position: 0,
      completedAt: "2026-03-13T10:00:00.000Z",
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T10:00:00.000Z",
    });

    const res = await request(createApp())
      .patch("/api/today/focus/focus-1")
      .send({ notes: "Done", completedAt: "2026-03-13T10:00:00.000Z" });

    expect(res.status).toBe(200);
    expect(getFocusItemById).toHaveBeenCalledWith("focus-1");
    expect(updateFocusItem).toHaveBeenCalledWith("focus-1", {
      notes: "Done",
      completedAt: "2026-03-13T10:00:00.000Z",
    });
    expect(logActivity).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        companyId: "workspace-1",
        action: "today.focus.updated",
        entityType: "today_focus_item",
        entityId: "focus-1",
      }),
    );
  });

  it("deletes a focus item", async () => {
    getFocusItemById.mockResolvedValueOnce({
      id: "focus-1",
      workspaceId: "workspace-1",
      date: "2026-03-13",
      title: "Ship the API",
      notes: null,
      areaId: null,
      taskId: null,
      position: 0,
      completedAt: null,
      createdAt: "2026-03-13T00:00:00.000Z",
      updatedAt: "2026-03-13T00:00:00.000Z",
    });
    deleteFocusItem.mockResolvedValueOnce({
      id: "focus-1",
      workspaceId: "workspace-1",
    });

    const res = await request(createApp()).delete("/api/today/focus/focus-1");

    expect(res.status).toBe(204);
    expect(deleteFocusItem).toHaveBeenCalledWith("focus-1");
    expect(logActivity).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        companyId: "workspace-1",
        action: "today.focus.deleted",
        entityType: "today_focus_item",
        entityId: "focus-1",
      }),
    );
  });
});
