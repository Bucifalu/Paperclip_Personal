import { Router } from "express";
import type { Db } from "@paperclipai/db";
import {
  createRoutineSchema,
  listRoutineInstancesQuerySchema,
  updateRoutineSchema,
  updateRoutineInstanceSchema,
} from "@paperclipai/shared";
import { validate } from "../middleware/validate.js";
import { logActivity, routineService } from "../services/index.js";
import { assertCompanyAccess, getActorInfo } from "./authz.js";

function resolveInstancesDate(rawDate: unknown) {
  const parsed = listRoutineInstancesQuerySchema.safeParse({
    date: typeof rawDate === "string" ? rawDate : new Date().toISOString().slice(0, 10),
  });
  return parsed.success ? parsed.data.date : new Date().toISOString().slice(0, 10);
}

export function routineRoutes(db: Db) {
  const router = Router();
  const svc = routineService(db);

  router.get("/workspaces/:workspaceId/routines", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const result = await svc.list(workspaceId);
    res.json(result);
  });

  router.post("/workspaces/:workspaceId/routines", validate(createRoutineSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const routine = await svc.create(workspaceId, req.body);
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "routine.created",
      entityType: "routine",
      entityId: routine.id,
      details: { name: routine.name },
    });
    res.status(201).json(routine);
  });

  router.patch("/routines/:id", validate(updateRoutineSchema), async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getById(id);
    if (!existing) {
      res.status(404).json({ error: "Routine not found" });
      return;
    }
    assertCompanyAccess(req, existing.workspaceId);
    const routine = await svc.update(id, req.body);
    if (!routine) {
      res.status(404).json({ error: "Routine not found" });
      return;
    }
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: existing.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "routine.updated",
      entityType: "routine",
      entityId: routine.id,
      details: req.body,
    });
    res.json(routine);
  });

  router.get("/workspaces/:workspaceId/routines/instances", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const result = await svc.listInstances(workspaceId, resolveInstancesDate(req.query.date));
    res.json(result);
  });

  router.patch("/routine-instances/:id", validate(updateRoutineInstanceSchema), async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getInstanceById(id);
    if (!existing) {
      res.status(404).json({ error: "Routine instance not found" });
      return;
    }
    assertCompanyAccess(req, existing.workspaceId);
    const instance = await svc.updateInstance(id, req.body);
    if (!instance) {
      res.status(404).json({ error: "Routine instance not found" });
      return;
    }
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: existing.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "routine_instance.updated",
      entityType: "routine_instance",
      entityId: instance.id,
      details: req.body,
    });
    res.json(instance);
  });

  return router;
}
