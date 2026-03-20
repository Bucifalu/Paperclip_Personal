import { Router } from "express";
import { z } from "zod";
import type { Db } from "@paperclipai/db";
import { validate } from "../middleware/validate.js";
import { memoryService } from "../services/index.js";
import { assertCompanyAccess, getActorInfo } from "./authz.js";

const createMemorySchema = z.object({
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().min(1),
  sourceConversationId: z.string().optional().nullable(),
  sourceMessageId: z.string().optional().nullable(),
});

export function memoryRoutes(db: Db) {
  const router = Router();
  const svc = memoryService(db);

  router.post("/workspaces/:workspaceId/memory", validate(createMemorySchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const actor = getActorInfo(req);
    const memory = await svc.create(workspaceId, {
      title: req.body.title,
      content: req.body.content,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      sourceConversationId: req.body.sourceConversationId ?? null,
      sourceMessageId: req.body.sourceMessageId ?? null,
    });
    res.status(201).json(memory);
  });

  router.get("/workspaces/:workspaceId/memory/:id", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const memory = await svc.getById(workspaceId, req.params.id as string);
    res.json(memory);
  });

  return router;
}
