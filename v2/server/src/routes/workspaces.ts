import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { createWorkspaceSchema, updateWorkspaceSchema } from "@paperclipai/shared";
import { forbidden } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { accessService, companyService, logActivity } from "../services/index.js";
import { assertBoard, assertCompanyAccess } from "./authz.js";

export function workspaceRoutes(db: Db) {
  const router = Router();
  const svc = companyService(db);
  const access = accessService(db);

  router.get("/", async (req, res) => {
    assertBoard(req);
    const result = await svc.list();
    if (req.actor.source === "local_implicit" || req.actor.isInstanceAdmin) {
      res.json(result);
      return;
    }
    const allowed = new Set(req.actor.companyIds ?? []);
    res.json(result.filter((workspace) => allowed.has(workspace.id)));
  });

  router.get("/stats", async (req, res) => {
    assertBoard(req);
    const allowed = req.actor.source === "local_implicit" || req.actor.isInstanceAdmin
      ? null
      : new Set(req.actor.companyIds ?? []);
    const stats = await svc.stats();
    if (!allowed) {
      res.json(stats);
      return;
    }
    const filtered = Object.fromEntries(
      Object.entries(stats).filter(([workspaceId]) => allowed.has(workspaceId)),
    );
    res.json(filtered);
  });

  router.get("/issues", (_req, res) => {
    res.status(400).json({
      error: "Missing workspaceId in path. Use /api/workspaces/{workspaceId}/issues.",
    });
  });

  router.get("/:workspaceId", async (req, res) => {
    assertBoard(req);
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const workspace = await svc.getById(workspaceId);
    if (!workspace) {
      res.status(404).json({ error: "Workspace not found" });
      return;
    }
    res.json(workspace);
  });

  router.post("/", validate(createWorkspaceSchema), async (req, res) => {
    assertBoard(req);
    if (!(req.actor.source === "local_implicit" || req.actor.isInstanceAdmin)) {
      throw forbidden("Instance admin required");
    }
    const workspace = await svc.create(req.body);
    await access.ensureMembership(workspace.id, "user", req.actor.userId ?? "local-board", "owner", "active");
    await logActivity(db, {
      companyId: workspace.id,
      actorType: "user",
      actorId: req.actor.userId ?? "board",
      action: "workspace.created",
      entityType: "workspace",
      entityId: workspace.id,
      details: { name: workspace.name },
    });
    res.status(201).json(workspace);
  });

  router.patch("/:workspaceId", validate(updateWorkspaceSchema), async (req, res) => {
    assertBoard(req);
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const workspace = await svc.update(workspaceId, req.body);
    if (!workspace) {
      res.status(404).json({ error: "Workspace not found" });
      return;
    }
    await logActivity(db, {
      companyId: workspaceId,
      actorType: "user",
      actorId: req.actor.userId ?? "board",
      action: "workspace.updated",
      entityType: "workspace",
      entityId: workspaceId,
      details: req.body,
    });
    res.json(workspace);
  });

  router.post("/:workspaceId/archive", async (req, res) => {
    assertBoard(req);
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const workspace = await svc.archive(workspaceId);
    if (!workspace) {
      res.status(404).json({ error: "Workspace not found" });
      return;
    }
    await logActivity(db, {
      companyId: workspaceId,
      actorType: "user",
      actorId: req.actor.userId ?? "board",
      action: "workspace.archived",
      entityType: "workspace",
      entityId: workspaceId,
    });
    res.json(workspace);
  });

  router.delete("/:workspaceId", async (req, res) => {
    assertBoard(req);
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const workspace = await svc.remove(workspaceId);
    if (!workspace) {
      res.status(404).json({ error: "Workspace not found" });
      return;
    }
    res.json({ ok: true });
  });

  return router;
}
