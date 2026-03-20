import { Router } from "express";
import type { Db } from "@paperclipai/db";
import {
  createTodayFocusItemSchema,
  getTodayQuerySchema,
  updateTodayFocusItemSchema,
  upsertDailyNoteSchema,
} from "@paperclipai/shared";
import { validate } from "../middleware/validate.js";
import { logActivity, todayService } from "../services/index.js";
import { assertCompanyAccess, getActorInfo } from "./authz.js";

function resolveTodayDate(rawDate: unknown) {
  const parsed = getTodayQuerySchema.safeParse({
    date: typeof rawDate === "string" ? rawDate : undefined,
  });
  return parsed.success && parsed.data.date
    ? parsed.data.date
    : new Date().toISOString().slice(0, 10);
}

export function todayRoutes(db: Db) {
  const router = Router();
  const svc = todayService(db);

  router.get("/workspaces/:workspaceId/today", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const result = await svc.getToday(workspaceId, resolveTodayDate(req.query.date));
    res.json(result);
  });

  router.put("/workspaces/:workspaceId/today/note", validate(upsertDailyNoteSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const note = await svc.upsertNote(workspaceId, req.body);
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "today.note.updated",
      entityType: "daily_note",
      entityId: note.id,
      details: { date: note.date },
    });
    res.json(note);
  });

  router.post("/workspaces/:workspaceId/today/focus", validate(createTodayFocusItemSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const focusItem = await svc.createFocusItem(workspaceId, req.body);
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "today.focus.created",
      entityType: "today_focus_item",
      entityId: focusItem.id,
      details: { title: focusItem.title, date: focusItem.date },
    });
    res.status(201).json(focusItem);
  });

  router.patch("/today/focus/:id", validate(updateTodayFocusItemSchema), async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getFocusItemById(id);
    if (!existing) {
      res.status(404).json({ error: "Focus item not found" });
      return;
    }
    assertCompanyAccess(req, existing.workspaceId);
    const focusItem = await svc.updateFocusItem(id, req.body);
    if (!focusItem) {
      res.status(404).json({ error: "Focus item not found" });
      return;
    }
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: existing.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "today.focus.updated",
      entityType: "today_focus_item",
      entityId: focusItem.id,
      details: req.body,
    });
    res.json(focusItem);
  });

  router.delete("/today/focus/:id", async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getFocusItemById(id);
    if (!existing) {
      res.status(404).json({ error: "Focus item not found" });
      return;
    }
    assertCompanyAccess(req, existing.workspaceId);
    const deleted = await svc.deleteFocusItem(id);
    if (!deleted) {
      res.status(404).json({ error: "Focus item not found" });
      return;
    }
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: existing.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "today.focus.deleted",
      entityType: "today_focus_item",
      entityId: existing.id,
      details: { date: existing.date },
    });
    res.status(204).end();
  });

  return router;
}
