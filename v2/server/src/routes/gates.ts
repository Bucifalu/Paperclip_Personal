import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { createGateSchema, resolveGateSchema } from "@paperclipai/shared";
import { validate } from "../middleware/validate.js";
import { gateService, logActivity } from "../services/index.js";
import { assertBoard, assertCompanyAccess, getActorInfo } from "./authz.js";

export function gateRoutes(db: Db) {
  const router = Router();
  const svc = gateService(db);

  router.get("/workspaces/:workspaceId/gates", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const status = req.query.status as string | undefined;
    const result = await svc.list(workspaceId, status);
    res.json(result);
  });

  router.get("/gates/:id", async (req, res) => {
    const id = req.params.id as string;
    const gate = await svc.getById(id);
    if (!gate) {
      res.status(404).json({ error: "Gate not found" });
      return;
    }
    assertCompanyAccess(req, gate.workspaceId);
    res.json(gate);
  });

  router.post("/workspaces/:workspaceId/gates", validate(createGateSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const actor = getActorInfo(req);
    const gate = await svc.create(workspaceId, {
      ...req.body,
      requestedByUserId: actor.actorType === "user" ? actor.actorId : null,
      requestedByAgentId:
        req.body.requestedByAgentId ?? (actor.actorType === "agent" ? actor.actorId : null),
      status: "pending",
      decisionNote: null,
      decidedByUserId: null,
      decidedAt: null,
      updatedAt: new Date(),
    });

    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "gate.created",
      entityType: "gate",
      entityId: gate.id,
      details: { type: gate.type },
    });

    res.status(201).json(gate);
  });

  router.post("/gates/:id/approve", validate(resolveGateSchema), async (req, res) => {
    assertBoard(req);
    const id = req.params.id as string;
    const { gate, applied } = await svc.approve(
      id,
      req.body.decidedByUserId ?? "board",
      req.body.decisionNote,
    );

    if (applied) {
      await logActivity(db, {
        companyId: gate.workspaceId,
        actorType: "user",
        actorId: req.actor.userId ?? "board",
        action: "gate.approved",
        entityType: "gate",
        entityId: gate.id,
        details: { type: gate.type },
      });
    }

    res.json(gate);
  });

  router.post("/gates/:id/reject", validate(resolveGateSchema), async (req, res) => {
    assertBoard(req);
    const id = req.params.id as string;
    const { gate, applied } = await svc.reject(
      id,
      req.body.decidedByUserId ?? "board",
      req.body.decisionNote,
    );

    if (applied) {
      await logActivity(db, {
        companyId: gate.workspaceId,
        actorType: "user",
        actorId: req.actor.userId ?? "board",
        action: "gate.rejected",
        entityType: "gate",
        entityId: gate.id,
        details: { type: gate.type },
      });
    }

    res.json(gate);
  });

  return router;
}
