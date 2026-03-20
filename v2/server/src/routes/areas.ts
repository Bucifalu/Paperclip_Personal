import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { createAreaSchema, updateAreaSchema } from "@paperclipai/shared";
import { validate } from "../middleware/validate.js";
import { areaService, logActivity } from "../services/index.js";
import { assertCompanyAccess, getActorInfo } from "./authz.js";

export function areaRoutes(db: Db) {
  const router = Router();
  const svc = areaService(db);

  router.get("/workspaces/:workspaceId/areas", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const result = await svc.list(workspaceId);
    res.json(result);
  });

  router.post("/workspaces/:workspaceId/areas", validate(createAreaSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const area = await svc.create(workspaceId, req.body);
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "area.created",
      entityType: "area",
      entityId: area.id,
      details: { name: area.name },
    });
    res.status(201).json(area);
  });

  router.patch("/areas/:id", validate(updateAreaSchema), async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getById(id);
    if (!existing) {
      res.status(404).json({ error: "Area not found" });
      return;
    }
    assertCompanyAccess(req, existing.workspaceId);
    const area = await svc.update(id, req.body);
    if (!area) {
      res.status(404).json({ error: "Area not found" });
      return;
    }
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: area.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "area.updated",
      entityType: "area",
      entityId: area.id,
      details: req.body,
    });
    res.json(area);
  });

  return router;
}
