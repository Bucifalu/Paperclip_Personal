import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { z } from "zod";
import { validate } from "../middleware/validate.js";
import { logActivity } from "../services/index.js";
import { createBrainService } from "../services/brain.js";
import { assertBoard, assertCompanyAccess, getActorInfo } from "./authz.js";

const saveMemorySchema = z
  .object({
    companyId: z.string().trim().min(1),
    projectId: z.string().trim().min(1).optional(),
    decision: z.unknown(),
  })
  .strict();

const retrieveMemoryQuerySchema = z.object({
  companyId: z.string().trim().min(1),
  q: z.string().trim().min(1),
  projectId: z.string().trim().min(1).optional(),
  limit: z.coerce.number().int().positive().max(10).optional(),
});

export function brainRoutes(
  db: Db,
  options?: {
    service?: ReturnType<typeof createBrainService>;
    logActivityFn?: typeof logActivity;
  },
) {
  const router = Router();
  const service = options?.service ?? createBrainService();
  const logActivityFn = options?.logActivityFn ?? logActivity;

  router.post("/brain/memories", validate(saveMemorySchema), async (req, res) => {
    assertBoard(req);
    assertCompanyAccess(req, req.body.companyId);

    const memory = await service.saveLeaderMemory({
      companyId: req.body.companyId,
      userId: req.actor.userId ?? "board-user",
      projectId: req.body.projectId,
      decision: req.body.decision,
    });

    const actor = getActorInfo(req);
    await logActivityFn(db, {
      companyId: memory.companyId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "brain.memory_saved",
      entityType: "brain_memory",
      entityId: memory.id,
      details: {
        projectId: memory.projectId ?? null,
        title: memory.title,
      },
    });

    res.status(201).json(memory);
  });

  router.get("/brain/memories", async (req, res) => {
    assertBoard(req);
    const parsed = retrieveMemoryQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid memory query", details: parsed.error.issues });
      return;
    }
    assertCompanyAccess(req, parsed.data.companyId);

    const memories = await service.retrieveRelevantMemory({
      companyId: parsed.data.companyId,
      query: parsed.data.q,
      projectId: parsed.data.projectId,
      limit: parsed.data.limit,
    });

    res.json(memories);
  });

  return router;
}
