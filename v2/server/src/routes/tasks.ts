import { Router, type Request } from "express";
import type { Db } from "@paperclipai/db";
import { createTaskSchema, updateTaskSchema } from "@paperclipai/shared";
import { forbidden, unauthorized } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { accessService, agentService, heartbeatService, issueService, logActivity } from "../services/index.js";
import { deriveTaskPausePatch, isPausedTaskStatus } from "../services/task-pause-state.js";
import { assertCompanyAccess, getActorInfo } from "./authz.js";

function canCreateAgentsLegacy(agent: { permissions: Record<string, unknown> | null | undefined; role: string }) {
  if (agent.role === "ceo") return true;
  if (!agent.permissions || typeof agent.permissions !== "object") return false;
  return Boolean((agent.permissions as Record<string, unknown>).canCreateAgents);
}

export function taskRoutes(db: Db) {
  const router = Router();
  const svc = issueService(db);
  const access = accessService(db);
  const agentsSvc = agentService(db);
  const heartbeat = heartbeatService(db);

  async function assertCanAssignTasks(req: Request, companyId: string) {
    assertCompanyAccess(req, companyId);
    if (req.actor.type === "board") {
      if (req.actor.source === "local_implicit" || req.actor.isInstanceAdmin) return;
      const allowed = await access.canUser(companyId, req.actor.userId, "tasks:assign");
      if (!allowed) throw forbidden("Missing permission: tasks:assign");
      return;
    }
    if (req.actor.type === "agent") {
      if (!req.actor.agentId) throw forbidden("Agent authentication required");
      const allowedByGrant = await access.hasPermission(companyId, "agent", req.actor.agentId, "tasks:assign");
      if (allowedByGrant) return;
      const actorAgent = await agentsSvc.getById(req.actor.agentId);
      if (actorAgent && actorAgent.companyId === companyId && canCreateAgentsLegacy(actorAgent)) return;
      throw forbidden("Missing permission: tasks:assign");
    }
    throw unauthorized();
  }

  router.get("/workspaces/tasks", (_req, res) => {
    res.status(400).json({
      error: "Missing workspaceId in path. Use /api/workspaces/{workspaceId}/tasks.",
    });
  });

  router.get("/workspaces/:workspaceId/tasks", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const result = await svc.list(workspaceId, {
      status: req.query.status as string | undefined,
      assigneeAgentId: req.query.assigneeAgentId as string | undefined,
      assigneeUserId: req.query.assigneeUserId as string | undefined,
      touchedByUserId: req.query.touchedByUserId as string | undefined,
      unreadForUserId: req.query.unreadForUserId as string | undefined,
      projectId: req.query.projectId as string | undefined,
      parentId: req.query.parentId as string | undefined,
      labelId: req.query.labelId as string | undefined,
      q: req.query.q as string | undefined,
    });
    res.json(result);
  });

  router.get("/tasks/:id", async (req, res) => {
    const id = req.params.id as string;
    const task = await svc.getById(id);
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    assertCompanyAccess(req, task.companyId);
    res.json(task);
  });

  router.post("/workspaces/:workspaceId/tasks", validate(createTaskSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    if (req.body.assigneeAgentId || req.body.assigneeUserId) {
      await assertCanAssignTasks(req, workspaceId);
    }

    const actor = getActorInfo(req);
    const task = await svc.create(workspaceId, {
      ...req.body,
      createdByAgentId: actor.agentId,
      createdByUserId: actor.actorType === "user" ? actor.actorId : null,
    });

    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "task.created",
      entityType: "task",
      entityId: task.id,
      details: { title: task.title, identifier: task.identifier },
    });

    res.status(201).json(task);
  });

  router.patch("/tasks/:id", validate(updateTaskSchema), async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getById(id);
    if (!existing) {
      res.status(404).json({ error: "Task not found" });
      return;
    }
    assertCompanyAccess(req, existing.companyId);
    const assigneeWillChange =
      (req.body.assigneeAgentId !== undefined && req.body.assigneeAgentId !== existing.assigneeAgentId) ||
      (req.body.assigneeUserId !== undefined && req.body.assigneeUserId !== existing.assigneeUserId);
    if (assigneeWillChange) {
      await assertCanAssignTasks(req, existing.companyId);
    }

    const actor = getActorInfo(req);
    const { hiddenAt: hiddenAtRaw, pauseReason, ...updateFields } = req.body;
    if (hiddenAtRaw !== undefined) {
      updateFields.hiddenAt = hiddenAtRaw ? new Date(hiddenAtRaw) : null;
    }
    Object.assign(
      updateFields,
      deriveTaskPausePatch({
        existingStatus: existing.status,
        existingPausedPreviousStatus: existing.pausedPreviousStatus,
        nextStatus: typeof updateFields.status === "string" ? updateFields.status : null,
        actorAgentId: actor.agentId,
        actorUserId: actor.actorType === "user" ? actor.actorId : null,
        pauseReason: typeof pauseReason === "string" ? pauseReason : null,
      }),
    );

    const task = await svc.update(id, updateFields);
    if (!task) {
      res.status(404).json({ error: "Task not found" });
      return;
    }

    if (isPausedTaskStatus(task.status)) {
      await heartbeat.pauseIssueExecution(task.id);
    }

    await logActivity(db, {
      companyId: task.companyId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "task.updated",
      entityType: "task",
      entityId: task.id,
      details: req.body,
    });

    res.json(task);
  });

  return router;
}
